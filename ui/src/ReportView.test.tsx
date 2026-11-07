import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PactList, withoutPact } from './ReportView'
import type { PactRow } from './types'

const R = (id: string, result: string): PactRow => ({ id, result, statement: `${id} text`, source: 'docs', findings: [] })

describe('PactList', () => {
  it('shows 3 applicable rules first, then all, with not-applicable folded away', () => {
    const rows = [R('A', 'pass'), R('B', 'pass'), R('C', 'fail'), R('D', 'pass'), R('E', 'pass'), R('N1', 'not applicable'), R('N2', 'not applicable')]
    const { container } = render(<PactList rows={rows} />)
    const visible = () => [...container.querySelectorAll('section > ul > li code')].map((c) => c.textContent)
    expect(visible()).toEqual(['C', 'A', 'B'])
    expect(screen.getByText(/4 of 5 passed/)).toBeInTheDocument()
    expect(screen.getAllByLabelText('pass').length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('button', { name: 'View 2 more' }))
    expect(visible()).toEqual(['C', 'A', 'B', 'D', 'E'])
    expect(container.querySelector('details')!.open).toBe(false)
    expect(screen.getByText('Not applicable (2)')).toBeInTheDocument()
  })

  it('drops the markdown Pact table but keeps the other sections', () => {
    const md = '# Omen\n## Install\nx\n## Checks against the Pact\n| a |\n## Publish\ny'
    expect(withoutPact(md)).toBe('# Omen\n## Install\nx\n\n## Publish\ny')
  })
})
