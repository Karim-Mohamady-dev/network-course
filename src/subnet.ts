// Pure subnet math — no UI, no imports. Tested by /tmp/subnet-test.mjs.

export type Octets = [number, number, number, number]

export interface SubnetResult {
  ip: string
  cidr: number
  mask: string
  maskOctets: Octets
  network: string
  broadcast: string
  firstUsable: string | null
  lastUsable: string | null
  usableHosts: number
  totalAddresses: number
  /** index of the "interesting octet" (0-based): the first octet that is not 255 in the mask */
  interestingOctet: number
  /** magic number for the interesting octet: 256 - mask octet */
  magicNumber: number
  /** all subnet start values (0..255 step magic) in the interesting octet */
  subnetStarts: number[]
  /** subnet start value that contains the given IP */
  ownSubnetStart: number
  /** next subnet start after the IP's subnet (256 if none) */
  nextSubnetStart: number
}

export function parseIp(input: string): Octets | null {
  const parts = input.trim().split('.')
  if (parts.length !== 4) return null
  const nums: number[] = []
  for (const p of parts) {
    if (p === '' || !/^\d{1,3}$/.test(p)) return null
    const n = Number(p)
    if (n < 0 || n > 255) return null
    nums.push(n)
  }
  return nums as Octets
}

export function octetsToString(o: Octets): string {
  return o.join('.')
}

export function maskOctets(cidr: number): Octets {
  const out: Octets = [0, 0, 0, 0]
  for (let i = 0; i < 4; i++) {
    const bits = Math.max(0, Math.min(8, cidr - i * 8))
    out[i] = bits === 0 ? 0 : (0xff << (8 - bits)) & 0xff
  }
  return out
}

export function calculateSubnet(ipStr: string, cidr: number): SubnetResult | null {
  const ip = parseIp(ipStr)
  if (!ip || cidr < 0 || cidr > 32 || !Number.isInteger(cidr)) return null
  const mask = maskOctets(cidr)
  const network: Octets = [0, 0, 0, 0]
  const broadcast: Octets = [0, 0, 0, 0]
  for (let i = 0; i < 4; i++) {
    network[i] = ip[i] & mask[i]
    broadcast[i] = network[i] | (~mask[i] & 0xff)
  }
  const hostBits = 32 - cidr
  const totalAddresses = Math.pow(2, hostBits)
  const usableHosts = hostBits >= 2 ? totalAddresses - 2 : 0

  const toNum = (o: Octets) => ((o[0] * 256 + o[1]) * 256 + o[2]) * 256 + o[3]
  const toOctets = (n: number): Octets => [
    Math.floor(n / 16777216) % 256,
    Math.floor(n / 65536) % 256,
    Math.floor(n / 256) % 256,
    n % 256,
  ]
  const first = usableHosts > 0 ? toOctets(toNum(network) + 1) : null
  const last = usableHosts > 0 ? toOctets(toNum(broadcast) - 1) : null

  // Interesting octet: first octet where the mask is neither 255 nor 0 (for /32 there is none)
  let interestingOctet = 3
  for (let i = 0; i < 4; i++) {
    if (mask[i] !== 255) {
      interestingOctet = i
      break
    }
  }
  if (cidr === 32) interestingOctet = 3
  const magicNumber = 256 - mask[interestingOctet]
  const subnetStarts: number[] = []
  for (let s = 0; s < 256; s += magicNumber) subnetStarts.push(s)
  const ownSubnetStart = Math.floor(ip[interestingOctet] / magicNumber) * magicNumber
  const nextSubnetStart = ownSubnetStart + magicNumber

  return {
    ip: octetsToString(ip),
    cidr,
    mask: octetsToString(mask),
    maskOctets: mask,
    network: octetsToString(network),
    broadcast: octetsToString(broadcast),
    firstUsable: first ? octetsToString(first) : null,
    lastUsable: last ? octetsToString(last) : null,
    usableHosts,
    totalAddresses,
    interestingOctet,
    magicNumber,
    subnetStarts,
    ownSubnetStart,
    nextSubnetStart,
  }
}

/** Step-by-step solver text values for the 3-step Magic Number method. */
export interface SolverSteps {
  magicNumber: number
  maskOctet: number
  hostOctet: number
  networkOctet: number
  nextSubnetOctet: number
  broadcastOctet: number
}

export function solveSteps(ipStr: string, cidr: number): SolverSteps | null {
  const res = calculateSubnet(ipStr, cidr)
  if (!res) return null
  const ip = parseIp(ipStr)!
  return {
    magicNumber: res.magicNumber,
    maskOctet: res.maskOctets[res.interestingOctet],
    hostOctet: ip[res.interestingOctet],
    networkOctet: res.ownSubnetStart,
    nextSubnetOctet: res.nextSubnetStart,
    broadcastOctet: res.nextSubnetStart - 1,
  }
}
