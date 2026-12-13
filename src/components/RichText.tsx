import { Fragment, type ReactNode } from 'react'

/** Renders **bold** spans inside a plain string. */
export function RichText({ text }: { text: string }): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i}>{part.slice(2, -2)}</strong>
        }
        return <Fragment key={i}>{part}</Fragment>
      })}
    </>
  )
}

/** Renders a code line, highlighting the "→" arrows with `.k`. */
export function CodeLine({ text }: { text: string }): ReactNode {
  const parts = text.split(/(→)/g)
  return (
    <>
      {parts.map((part, i) =>
        part === '→' ? (
          <span className="k" key={i}>
            →
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}
