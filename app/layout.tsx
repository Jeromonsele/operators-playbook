import CoachProvider from './coach-context';
import CompanionPresence from './companion-presence';
import PhoneLayout from './phone-layout';
import type { Metadata, Viewport } from 'next';
import './globals.css';
import './workspace.css';
import './phone-layout.css';
export const viewport:Viewport={width:'device-width',initialScale:1,viewportFit:'cover',interactiveWidget:'resizes-content'};
export const metadata:Metadata={title:"The Operator's Playbook | TVGG",description:'Remember the details. Keep your word. Build an operating system that gives you time back.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body><CoachProvider><PhoneLayout/>{children}<CompanionPresence/></CoachProvider></body></html>}
