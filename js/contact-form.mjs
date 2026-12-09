import { o as jsx } from './react.Dxe_2v0O.mjs';

function openInquiryDraft(event) {
  event.preventDefault();
  const fields = new FormData(event.currentTarget);
  const details = ['Name', 'Email', 'Company', 'Service', 'Budget']
    .filter((name) => fields.get(name)?.trim())
    .map((name) => `${name}: ${fields.get(name).trim()}`);
  const body = [...details, '', fields.get('Message').trim()].join('\r\n');
  const subject = encodeURIComponent('New project inquiry for Itswebly');
  window.location.href = `mailto:hello.anukaran@gmail.com?subject=${subject}&body=${encodeURIComponent(body)}`;
}

export function ProjectInquiryForm({ className, children }) {
  return jsx('form', {
    className,
    'data-framer-name': 'Project Form',
    onSubmit: openInquiryDraft,
    children,
  });
}
