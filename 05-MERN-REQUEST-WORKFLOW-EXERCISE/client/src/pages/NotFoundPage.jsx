import { Link } from 'react-router';

export function NotFoundPage() {
  return <section className="not-found"><span className="eyebrow">404 / NOT FOUND</span><h1>This page isn’t here.</h1><p>Check the address or return to the start.</p><Link className="button primary" to="/">Go to home</Link></section>;
}

export function NotAllowedPage() {
  return <section className="not-found"><span className="eyebrow">ACCESS RESTRICTED</span><h1>You don’t have access to this page.</h1><p>This action is not available for your account role.</p><Link className="button primary" to="/requests">Back to requests</Link></section>;
}
