import { Theme } from '@radix-ui/themes';
import '@radix-ui/themes/styles.css';
import './globals.css';

export const metadata = {
  title: 'BalconyFit · A garden that fits your week',
  description: 'Check whether two pots and their care routine fit your Hyderabad balcony and your week.'
};

export const viewport = { themeColor: '#f7f5ec' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Theme appearance="light" accentColor="grass" grayColor="sage" radius="medium">
          {children}
        </Theme>
      </body>
    </html>
  );
}
