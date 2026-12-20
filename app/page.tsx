import './consultation.css';
import { WhatsApp } from '../components/RentalContact';
import Showcase from '@/components/Showcase';
import ProductImage from '@/components/ProductImage';
import { faqs, product, money, totals } from '@/lib/product';
import FlodeskSignupPopup from '@/components/FlodeskSignupPopup';
import type { Metadata } from 'next';


const url = 'https://www.rental.metsnepal.com/';
const mainSite = 'https://www.metsnepal.com/';
const title = 'Oxygen Concentrator Rental in Kathmandu & Lalitpur | METS Nepal';
const description = 'Rent a 5-litre AirSep VisionAire 5 in Kathmandu or Lalitpur for ' + money(product.price) + ' per month. See the refundable deposit and delivery fee. Pay on delivery.';
const photo = new URL(product.images[0], url).href;
const valley = totals(1, 'valley');

export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, siteName: 'METS Nepal', type: 'website', locale: 'en_NP', images: [photo] },
  twitter: { card: 'summary_large_image', title, description, images: [photo] },
};

const service = {
  '@context': 'https://schema.org', '@type': 'Service', url, image: photo,
  name: 'AirSep VisionAire 5 oxygen concentrator rental in Kathmandu and Lalitpur',
  provider: {
    '@type': 'Organization', '@id': mainSite + '#business', url: mainSite,
    name: 'Multi Equipment Trade and Services Pvt. Ltd.', alternateName: 'METS Nepal',
    telephone: '+97715268736',
    address: { '@type': 'PostalAddress', streetAddress: 'Chakupat-10', addressLocality: 'Lalitpur', addressCountry: 'NP' },
  },
  areaServed: ['Kathmandu', 'Lalitpur'].map(name => ({ '@type': 'City', name })),
  offers: {
    '@type': 'Offer', url, priceCurrency: 'NPR', price: product.price,
    priceSpecification: { '@type': 'UnitPriceSpecification', priceCurrency: 'NPR', price: product.price,
      unitText: 'month', referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' } },
  },
};

export default function Home() {
  return <><main>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(service)}} />
    <section className="hero">
      <div className="hero-copy local-rental">
        <span className="eyebrow">METS Nepal · AirSep VisionAire 5</span>
        <h1>Oxygen concentrator rental in <em>Kathmandu and Lalitpur</em></h1>
        <p className="hero-sub">5-litre home oxygen concentrator</p>
        <p className="rental-rate"><strong>{money(product.price)}</strong> per month</p>
        <p className="rental-total">Pay <b>{money(valley.total)} on delivery</b> for one unit in Kathmandu Valley. This includes the first month’s rent, a {money(product.deposit)} refundable deposit and {money(valley.delivery)} delivery.</p>
        <div className="rental-actions"><a href="/checkout" className="button">Rent Now <span>↗</span></a><WhatsApp variant="hero"/></div>
        <p className="rental-contact">Questions about delivery? <a href="tel:+97715268736">Call 01-5268736</a></p>
      </div>
      <div className="hero-visual"><span className="visual-label">AIRSEP / VISIONAIRE 5</span><ProductImage src={product.images[0]}/><div className="visual-caption"><span>Designed for your home.</span><strong>1–5 LPM <small>continuous flow</small></strong></div></div></section><div className="trust-strip"><span>◉ Cash on delivery</span><span>↗ Delivery across Nepal*</span><span>♡ Email customer support</span><span>✓ Simple order process</span></div><Showcase/><section className="benefits section"><div className="section-heading"><span className="eyebrow">THOUGHTFULLY DESIGNED</span><h2>Less complexity.<br/>More everyday comfort.</h2><p>Practical features that help oxygen therapy fit into your home routine.</p></div><div className="benefit-grid">{[['01','Quiet presence','A listed 39 dB(A) sound level helps keep background noise low.'],['02','Efficient by design','290 watts across all flow settings. Running cost depends on your usage and electricity tariff.'],['03','Easy to reposition','A 13.6 kg unit with handles and four caster wheels for moving indoors.'],['04','Straightforward controls','A readable flowmeter, on/off switch, and operating-hour meter support daily use.'],['05','Low routine maintenance','Follow the manual’s cleaning instructions and contact your provider for servicing.'],['06','Built-in awareness','Alarms alert you to power interruption and certain equipment faults. Oxygen monitoring depends on the model.']].map(([n,title,body])=><article key={n}><span>{n}</span><h3>{title}</h3><p>{body}</p></article>)}</div><p className="medical">For prescribed supplemental oxygen. Follow your clinician’s flow setting and keep an appropriate backup oxygen supply available. <a href="https://www.caireinc.com/product/airsep-visionaire/" target="_blank" rel="noreferrer">Manufacturer specifications ↗</a></p><a className="text-link" href="/checkout">Rent the VisionAire 5 →</a></section><section className="testimonials section"><span className="eyebrow">EVERYDAY EXPERIENCES</span><h2>Part of their home routine.</h2><div className="quotes"><figure><span>“</span><blockquote>I have been using the VisionAire oxygen concentrator for 10 years. Its simple operation has made my daily oxygen therapy easier to manage at home.</blockquote><figcaption><b>Dr. Sanita Shrestha</b><small>Samakhushi</small></figcaption></figure><figure><span>“</span><blockquote>I have been using the VisionAire oxygen concentrator for 7 years. I appreciate the convenience it brings to my home oxygen routine.</blockquote><figcaption><b>Uttam Bhattari</b><small>Maharajgunj</small></figcaption></figure></div></section><section className="faq section" id="faq"><div><span className="eyebrow">GOOD TO KNOW</span><h2>A few answers,<br/>before you order.</h2><p>Visit <a href={mainSite}>METS Nepal ↗</a> for equipment and service, or <a href={mainSite + "oxygen-concentrator-price-in-nepal"}>compare rental and purchase options</a>.</p><p>Need something else?<br/><a href="mailto:metsnepal.services@gmail.com">Talk to us by email ↗</a></p></div><div>{faqs.map(([q,a])=><details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}</div></section><section className="final-cta"><span className="eyebrow">YOUR NEXT STEP</span><h2>Home oxygen support,<br/>with a simpler start.</h2><p>NPR 5,000 / month. Refundable deposit. Pay on delivery.</p><a href="/checkout" className="button light">Start your rental ↗</a></section><p className="coverage">*Delivery availability and timing are confirmed after your order. No guaranteed delivery time is advertised.</p></main><FlodeskSignupPopup/></>; }
