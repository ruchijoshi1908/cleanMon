export interface ScannerDemoDetection {
  id: string
  category: string
  confidence: number
  explanation: string
  monsterId: string
}

const demoDetections: ScannerDemoDetection[] = [
  {
    id: 'plastic',
    category: 'Plastic waste',
    confidence: 94,
    explanation: 'A simulated example of a lightweight, recyclable plastic item.',
    monsterId: 'plastigon',
  },
  {
    id: 'organic',
    category: 'Organic waste',
    confidence: 89,
    explanation: 'A simulated example of natural material suitable for composting.',
    monsterId: 'rotzilla',
  },
  {
    id: 'electronic',
    category: 'Electronic waste',
    confidence: 91,
    explanation: 'A simulated example of a discarded electronic component.',
    monsterId: 'electrox',
  },
  {
    id: 'construction',
    category: 'Construction waste',
    confidence: 86,
    explanation: 'A simulated example of leftover building or renovation material.',
    monsterId: 'rubblehorn',
  },
  {
    id: 'hazardous',
    category: 'Suspected hazardous waste',
    confidence: 82,
    explanation: 'A simulated caution example. Never approach or handle suspected hazardous material.',
    monsterId: 'toxigon',
  },
]

export function getDemoDetection(scanIndex: number): ScannerDemoDetection {
  return demoDetections[scanIndex % demoDetections.length]
}

export const demoDetectionCount = demoDetections.length
