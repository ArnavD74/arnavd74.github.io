import { motion } from 'framer-motion';
import { contact } from '../../data/contact';
import { copyText } from '../../lib/clipboard';
import { useToast } from '../../hooks/useToast';
import { riseIn } from '../../lib/motion';
import Reveal from '../ui/Reveal';
import SectionHeader from '../ui/SectionHeader';

const MailIcon = () => (
  <svg aria-hidden="true" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
    />
  </svg>
);

const contactItems = [
  {
    label: 'Email',
    value: contact.email,
    href: `mailto:${contact.email}`,
    icon: <MailIcon />,
  },
  {
    label: 'GitHub',
    value: contact.github,
    href: `https://${contact.github}`,
    icon: (
      <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
        />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    value: contact.linkedin,
    href: `https://${contact.linkedin}`,
    icon: (
      <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
];

const DESCRIBED_BY = 'say-hello-hint';

const Contact: React.FC = () => {
  const toast = useToast();


  /*
   * The primary CTA used to be a bare `mailto:`, which on a machine with no
   * registered mail handler — a locked-down enterprise image, a Chromebook, a
   * browser-only setup — produced nothing at all: no client, no error, no
   * feedback. Copying always works, and the toast is what makes it legible.
   * The Email row in the right-hand column still offers `mailto:` for anyone
   * who does want their client to open.
   */
  const copyEmail = async () => {
    const copied = await copyText(contact.email);
    toast(
      copied
        ? { message: 'copied', value: contact.email }
        : {
            message: 'couldn’t reach the clipboard — copy it manually:',
            value: contact.email,
            tone: 'warn',
          }
    );
  };

  // Asymmetric padding. This section ends on its content, so the full bottom
  // rhythm left 176px of dead ground between the last control and the footer
  // rule. The page should end on the CTA, not on a void.
  return (
    <section id="contact" className="pt-28 md:pt-44 pb-16 md:pb-20 relative">
      <div className="max-w-7xl mx-auto px-6">
        {/*
          Full-bleed, like every other section header. Nested inside the left
          grid column it was the only h2 on the site constrained to half the
          measure, so "Get in Touch" wrapped onto two lines at 1440 while
          "Background", "Career" and "Kind Words" all set on one — the section
          read as a different template.
        */}
        <SectionHeader index="100" label="Contact" title="Get in Touch" />

        {/*
          min-w-0 on both tracks: the contact rows below contain nowrap, truncated
          values whose min-content width (307px, from linkedin.com/in/dashaputra)
          otherwise sizes the single implicit track at 320px and pushes every
          child past the viewport. The min-w-0 already inside the card is a level
          too deep to help, because it is the track, not the card, being
          over-sized.
        */}
        <div className="grid md:grid-cols-2 gap-16 md:gap-24">
          {/* Left column */}
          <div className="min-w-0">
            <Reveal variants={riseIn} delay={0.3} margin="100px 0px">
              <p className="text-frost text-lg md:text-xl leading-relaxed mb-10">
                I'm always looking for new opportunities.
                <br />
                Whether you have a question or just want to say hi, I'd love to hear from you!
              </p>

              <div className="flex flex-wrap gap-4">
                <motion.button
                  type="button"
                  onClick={copyEmail}
                  aria-describedby={DESCRIBED_BY}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-primary text-base cursor-pointer"
                >
                  <svg
                    aria-hidden="true"
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  Say Hello
                </motion.button>
                {/* "Say Hello" names the intent, not the mechanism, so the
                    mechanism is supplied to assistive tech rather than left to
                    be discovered by pressing it. */}
                <span id={DESCRIBED_BY} className="sr-only">
                  Copies {contact.email} to your clipboard
                </span>

                <motion.a
                  href={contact.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-secondary text-base"
                >
                  <svg
                    aria-hidden="true"
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  Resume
                </motion.a>
              </div>
            </Reveal>
          </div>

          {/* Right column */}
          <div className="flex items-center min-w-0">
            <ul className="space-y-4 w-full">
              {contactItems.map((item, index) => (
                <Reveal
                  as="li"
                  key={item.label}
                  variants={riseIn}
                  delay={0.4 + index * 0.15}
                  margin="100px 0px"
                >
                  <a
                    href={item.href}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="group flex items-center gap-5 bento-card p-5 cursor-pointer
                               hover:translate-x-1.5 transition-transform duration-300"
                  >
                    <div
                      className="w-11 h-11 rounded-xl bg-slate/80 flex items-center justify-center
                                 text-ash group-hover:text-cyan group-hover:bg-cyan/10
                                 transition-colors duration-500 shrink-0"
                    >
                      {item.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-mono text-[10px] text-ash uppercase tracking-[0.2em] mb-0.5">
                        {item.label}
                      </h3>
                      <p className="font-body text-sm text-frost group-hover:text-cyan transition-colors duration-300 truncate">
                        {item.value}
                      </p>
                    </div>
                    <svg
                      aria-hidden="true"
                      className="w-4 h-4 text-zinc/50 group-hover:text-cyan/60 shrink-0
                                 transition-[color,opacity,transform] duration-300
                                 -translate-x-1 group-hover:translate-x-0 opacity-0 group-hover:opacity-100"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M7 17L17 7M17 7H7M17 7v10"
                      />
                    </svg>
                  </a>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>

    </section>
  );
};

export default Contact;
