import { NAMES, type NameKey } from './names'

type Props =
  | { name: NameKey; themed?: never; plain?: never; as?: 'span' | 'h1' | 'h2' | 'h3' }
  | { name?: never; themed: string; plain: string; as?: 'span' | 'h1' | 'h2' | 'h3' }

// Shows a themed name with its plain name beside it, so a new user always knows what a control does.
export function ThemedLabel(props: Props) {
  const { themed, plain } = props.name ? NAMES[props.name] : { themed: props.themed!, plain: props.plain! }
  const Tag = props.as ?? 'span'
  return (
    <Tag className="cj-label" title={plain}>
      <span className="cj-label-themed">{themed}</span>
      <span className="cj-label-plain"> ({plain})</span>
    </Tag>
  )
}
