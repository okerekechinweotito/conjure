import { NAMES, type NameKey } from './names'

type Common = { as?: 'span' | 'h1' | 'h2' | 'h3'; compact?: boolean }
type Props =
  | ({ name: NameKey; themed?: never; plain?: never } & Common)
  | ({ name?: never; themed: string; plain: string } & Common)

// Shows a themed name with its plain name beside it, so a new user always knows what a control does.
// `compact` keeps the plain name in the tooltip only (requirement 18.2: "next to it or in a tooltip").
export function ThemedLabel(props: Props) {
  const { themed, plain } = props.name ? NAMES[props.name] : { themed: props.themed!, plain: props.plain! }
  const Tag = props.as ?? 'span'
  return (
    <Tag className="cj-label" title={plain}>
      <span className="cj-label-themed">{themed}</span>
      {props.compact ? <span className="cj-sr"> ({plain})</span> : <span className="cj-label-plain"> ({plain})</span>}
    </Tag>
  )
}
