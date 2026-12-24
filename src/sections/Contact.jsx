import { useState } from 'react';
import { Mail, Phone, Send } from 'lucide-react';
import { Github, Linkedin } from '../components/Marks';
import CopyEmail from '../components/CopyEmail';
import Heading from '../components/Heading';
import { profile } from '../data/content';

const links = [
  { icon: Mail, label: profile.email, href: `mailto:${profile.email}` },
  { icon: Phone, label: profile.phone, href: `tel:${profile.phone.replaceAll(' ', '')}` },
  { icon: Github, label: 'github.com/Shiv-Chavda', href: profile.github },
  { icon: Linkedin, label: 'linkedin.com/in/shivchavda', href: profile.linkedin },
];

export default function Contact() {
  const [status, setStatus] = useState('idle');

  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus('sending');
    try {
      const res = await fetch(profile.formEndpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`Form service answered ${res.status}`);
      form.reset();
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="section wrap">
      <Heading>Get in touch</Heading>
      <p className="lede">
        Have a question about a project or a role in mind? I’d love to hear from you.
      </p>
      <div className="contact">
        <form className="panel form" onSubmit={submit}>
          <label htmlFor="name">Your name</label>
          <input id="name" name="name" autoComplete="name" required />
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" required />
          <label htmlFor="message">Your message</label>
          <textarea id="message" name="message" rows="5" required />
          <button type="submit" className="btn btn-hot" disabled={status === 'sending'}>
            <Send size={18} aria-hidden="true" />
            {status === 'sending' ? 'Sending message' : 'Send message'}
          </button>
          <p className="form-status" role="status">
            {status === 'sent' && 'Message sent. I will reply by email.'}
            {status === 'error' && `The message did not send. Try again, or email ${profile.email}.`}
          </p>
        </form>
        <div className="contact-side">
          <ul className="links">
            {links.map(({ icon: Icon, label, href }) => (
              <li key={href}>
                <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                  <Icon size={20} aria-hidden="true" />
                  <span>{label}</span>
                </a>
              </li>
            ))}
          </ul>
          <CopyEmail className="btn btn-sun" />
        </div>
      </div>
    </section>
  );
}
