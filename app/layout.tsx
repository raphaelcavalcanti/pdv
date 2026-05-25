import type {Metadata} from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RPM PDV - Gestão Completa POS',
  description: 'Sistema de PDV completo para gestão de inventário, clientes e relatórios financeiros.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  );
}
