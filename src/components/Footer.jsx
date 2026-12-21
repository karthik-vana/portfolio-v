import { ArrowUpRight, ArrowUp, Send } from 'lucide-react'
import { email, phone, whatsapp, socials } from '../profile'
export default function Footer() {
  return (
    <footer className="paper" id="contact">
      <div className="wrap">
        <div className="eyebrow">
          <i className="signal" /> Available for opportunities
        </div>
        <h2>
          Get in touch<span>.</span>
        </h2>
        <div className="contact-grid">
          <div className="address">
            <img
              loading="lazy"
              src="/profile_photo.jpg"
              width="84"
              height="94"
              alt="Karthik Vana"
            />
            <div>
              <a href={'mailto:' + email}>{email}</a>
              <a href={'tel:' + phone}>+91 93985 17097</a>
            </div>
          </div>
          <form action={whatsapp} method="get" target="_blank" rel="noopener noreferrer">
            <label htmlFor="hello">Start a WhatsApp conversation</label>
            <div>
              <input id="hello" name="text" placeholder="Say hello…" required maxLength={800} />
              <button>
                Open WhatsApp <Send size={16} />
              </button>
            </div>
          </form>
        </div>
        <div className="socials">
          {Object.entries(socials).map(([name, url]) => (
            <a key={name} href={url} rel="noreferrer" target="_blank">
              {name} <ArrowUpRight size={14} />
            </a>
          ))}
        </div>
        <div className="row">
          <small>© {new Date().getFullYear()} Karthik Vana</small>
          <a href="#intro" className="text-link">
            Back to top <ArrowUp size={16} />
          </a>
        </div>
      </div>
    </footer>
  )
}
