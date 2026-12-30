import { useState, type FormEvent } from 'react'
import { profile } from '../data/profile'
import { Heading } from './Heading'

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Older browsers and embedded pages.
    const area = Object.assign(document.createElement('textarea'), { value: text })
    area.style.cssText = 'position:fixed;opacity:0'
    document.body.append(area)
    area.select()
    const done = document.execCommand('copy')
    area.remove()
    return done
  }
}

function CopyAddress() {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className="btn btn-line"
      onClick={async () => {
        setDone(await copy(profile.email))
        setTimeout(() => setDone(false), 2500)
      }}
    >
      <span aria-live="polite">{done ? 'Copied' : 'Copy address'}</span>
    </button>
  )
}

type Fields = { name: string; reply: string; message: string }

const target = profile.email ? `send it to ${profile.email}` : 'paste it into a LinkedIn message'

/** The site has no server, so the form prepares the message and the visitor's own app sends it. */
function MessageForm() {
  const [fields, setFields] = useState<Fields>({ name: '', reply: '', message: '' })
  const [status, setStatus] = useState('')
  const set = (key: keyof Fields) => (e: { target: { value: string } }) => setFields({ ...fields, [key]: e.target.value })

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const subject = `Message from ${fields.name}, via your portfolio`
    const body = `${fields.message}\n\n${fields.name}\n${fields.reply}`
    const button = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
    if (button?.value === 'copy') {
      const done = await copy(`${subject}\n\n${body}`)
      setStatus(done ? `Message copied. Now ${target}.` : 'This browser blocks copying. Select the text and copy it by hand.')
      return
    }
    location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setStatus(`Your email app should open with the message ready to send. If it does not, copy the message and ${target}.`)
  }

  const input =
    'mt-1.5 block w-full rounded-xl border border-[rgb(206_221_244/0.3)] bg-night/60 px-4 py-3 text-ink transition-colors hover:border-body/50 focus:border-ember'
  return (
    <form onSubmit={send} className="glass rounded-[1.75rem] p-6 sm:p-9">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-ink">
          Your name
          <input required name="name" autoComplete="name" maxLength={100} value={fields.name} onChange={set('name')} className={input} />
        </label>
        <label className="block text-ink">
          Your email
          <input required type="email" name="email" autoComplete="email" maxLength={200} value={fields.reply} onChange={set('reply')} className={input} />
        </label>
        <label className="block text-ink sm:col-span-2">
          Message
          <textarea required name="message" rows={6} maxLength={1500} value={fields.message} onChange={set('message')} className={`${input} resize-y`} />
        </label>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {profile.email && (
          <button type="submit" value="mail" className="btn btn-solid">
            Write the email
          </button>
        )}
        <button type="submit" value="copy" className={`btn ${profile.email ? 'btn-line' : 'btn-solid'}`}>
          Copy the message
        </button>
        {!profile.email && (
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="btn btn-line">
            Open LinkedIn
          </a>
        )}
      </div>
      <p role="status" className="mt-4 text-[0.94rem]">
        {status || (profile.email ? 'This opens your own email app. Nothing is stored on this site.' : 'Copy your message here and send it on LinkedIn. Nothing is stored on this site.')}
      </p>
    </form>
  )
}

const ways: [term: string, text: string, href: string][] = [
  ...(profile.email ? [['Email', profile.email, `mailto:${profile.email}`] as [string, string, string]] : []),
  ['LinkedIn', profile.name, profile.linkedin],
  ['GitHub', 'Deepaksah07', profile.github],
]

export function Contact() {
  return (
    <section id="contact" data-scene="5">
      <div className="wrap grid min-h-svh place-items-center py-28 text-center">
        <div className="max-w-[34rem]">
          <Heading lines={['Write to me']} />
          <p className="lead mt-5 text-ink!">{profile.seeking}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {profile.email ? (
              <>
                <a href={`mailto:${profile.email}`} className="btn btn-solid">
                  Email me
                </a>
                <CopyAddress />
              </>
            ) : (
              <a href={profile.linkedin} target="_blank" rel="noreferrer" className="btn btn-solid">
                Message me on LinkedIn
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="wrap grid gap-12 pb-28 lg:grid-cols-[1fr_38rem] lg:items-end lg:gap-20">
        <dl className="veil space-y-5 text-[1.125rem]">
          {ways.map(([term, text, href]) => (
            <div key={term} className="border-t border-line pt-4">
              <dt className="text-[0.94rem] text-body">{term}</dt>
              <dd>
                <a href={href} {...(href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })} className="link break-all">
                  {text}
                </a>
              </dd>
            </div>
          ))}
          <div className="border-t border-line pt-4">
            <dt className="text-[0.94rem] text-body">CV</dt>
            <dd>
              <a href={profile.cv} download className="link">
                Download as PDF
              </a>
            </dd>
          </div>
        </dl>
        <MessageForm />
      </div>
    </section>
  )
}
