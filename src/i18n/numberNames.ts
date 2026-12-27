import type { Lang } from './i18n';

/**
 * Number names from 0 to 9,999, built by rule in both languages.
 * Tamil: the joining forms (நூற்று, ஆயிரத்து …) and the irregular 90 (தொண்ணூறு) and 900
 * (தொள்ளாயிரம்) are spelled out; the parts are written apart ("இருபத்து மூன்று") so a child can
 * see them. Developer draft, for review by a native-speaking teacher.
 */
const EN_ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

const TA_ONES = ['பூஜ்யம்', 'ஒன்று', 'இரண்டு', 'மூன்று', 'நான்கு', 'ஐந்து', 'ஆறு', 'ஏழு', 'எட்டு', 'ஒன்பது', 'பத்து', 'பதினொன்று', 'பன்னிரண்டு', 'பதிமூன்று', 'பதினான்கு', 'பதினைந்து', 'பதினாறு', 'பதினேழு', 'பதினெட்டு', 'பத்தொன்பது'];
const TA_TENS = ['', '', 'இருபது', 'முப்பது', 'நாற்பது', 'ஐம்பது', 'அறுபது', 'எழுபது', 'எண்பது', 'தொண்ணூறு'];
const TA_TENS_JOIN = ['', '', 'இருபத்து', 'முப்பத்து', 'நாற்பத்து', 'ஐம்பத்து', 'அறுபத்து', 'எழுபத்து', 'எண்பத்து', 'தொண்ணூற்று'];
const TA_HUNDREDS = ['', 'நூறு', 'இருநூறு', 'முந்நூறு', 'நானூறு', 'ஐந்நூறு', 'அறுநூறு', 'எழுநூறு', 'எண்ணூறு', 'தொள்ளாயிரம்'];
const TA_HUNDREDS_JOIN = ['', 'நூற்று', 'இருநூற்று', 'முந்நூற்று', 'நானூற்று', 'ஐந்நூற்று', 'அறுநூற்று', 'எழுநூற்று', 'எண்ணூற்று', 'தொள்ளாயிரத்து'];
const TA_THOUSANDS = ['', 'ஆயிரம்', 'இரண்டாயிரம்', 'மூவாயிரம்', 'நான்காயிரம்', 'ஐந்தாயிரம்', 'ஆறாயிரம்', 'ஏழாயிரம்', 'எட்டாயிரம்', 'ஒன்பதாயிரம்'];
const TA_THOUSANDS_JOIN = TA_THOUSANDS.map((s) => s.replace(/ஆயிரம்$/, 'ஆயிரத்து').replace(/ாயிரம்$/, 'ாயிரத்து'));

function english(n: number): string {
  if (n < 20) return EN_ONES[n];
  if (n < 100) return EN_TENS[Math.floor(n / 10)] + (n % 10 ? `-${EN_ONES[n % 10]}` : '');
  if (n < 1000) return `${EN_ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${english(n % 100)}` : ''}`;
  const rest = n % 1000;
  return `${EN_ONES[Math.floor(n / 1000)]} thousand${rest ? (rest < 100 ? ` and ${english(rest)}` : ` ${english(rest)}`) : ''}`;
}

function tamil(n: number): string {
  if (n < 20) return TA_ONES[n];
  if (n < 100) return n % 10 ? `${TA_TENS_JOIN[Math.floor(n / 10)]} ${TA_ONES[n % 10]}` : TA_TENS[n / 10];
  if (n < 1000) return n % 100 ? `${TA_HUNDREDS_JOIN[Math.floor(n / 100)]} ${tamil(n % 100)}` : TA_HUNDREDS[n / 100];
  return n % 1000 ? `${TA_THOUSANDS_JOIN[Math.floor(n / 1000)]} ${tamil(n % 1000)}` : TA_THOUSANDS[n / 1000];
}

export function numberName(n: number, lang: Lang): string {
  if (!Number.isInteger(n) || n < 0 || n > 9999) return String(n);
  return lang === 'ta' ? tamil(n) : english(n);
}
