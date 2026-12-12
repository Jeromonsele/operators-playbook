'use client';
import {usePathname} from 'next/navigation';
import LocalGuide from './local-guide';
export default function CompanionPresence(){const path=usePathname();return path==='/admin'||path?.startsWith('/admin/')||path==='/leads'||path==='/consultations'?null:<LocalGuide/>;}
