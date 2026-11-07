import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { NAMES } from './names'
import { ThemedLabel } from './ThemedLabel'

describe('ThemedLabel', () => {
  it('always renders the plain name beside the themed one', () => {
    for (const key of Object.keys(NAMES) as Array<keyof typeof NAMES>) {
      const { unmount } = render(<ThemedLabel name={key} />)
      expect(screen.getByText(NAMES[key].themed)).toBeInTheDocument()
      expect(screen.getByText(`(${NAMES[key].plain})`)).toBeInTheDocument()
      unmount()
    }
  })

  it('accepts an explicit pair and sets the plain name as the tooltip', () => {
    render(<ThemedLabel themed="Divine" plain="Plan" as="h2" />)
    expect(screen.getByRole('heading')).toHaveAttribute('title', 'Plan')
  })
})
