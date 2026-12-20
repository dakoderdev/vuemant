/** Contact details are made up: a reserved email domain and a number that can't be dialled. */
export function Footer() {
  return (
    <footer id="contact" aria-labelledby="contact-heading" className="bg-black px-6 pt-16 pb-6 md:px-8">
      <h2 id="contact-heading" className="pl-1 text-lg leading-tight text-[#ffe7c8]">
        Contact
      </h2>
      <div className="mt-6 grid gap-8 pl-1 text-lg leading-snug sm:grid-cols-3">
        <address className="not-italic">
          <h3 className="text-white/60">Studio</h3>
          <p className="mt-2">
            Atelierweg 12
            <br />
            3780 Gstaad, Switzerland
          </p>
        </address>
        <div>
          <h3 className="text-white/60">Get in touch</h3>
          <p className="mt-2">
            hello@vuement.example
            <br />
            +41 33 000 00 00
          </p>
        </div>
        <div>
          <h3 className="text-white/60">Visits</h3>
          <p className="mt-2">
            By appointment
            <br />
            Tuesday to Friday, 10:00 to 17:00
          </p>
        </div>
      </div>
      <p className="mt-16 text-center text-sm text-white/60">© 2026 Vuement. This is a demo store. Nothing here is really for sale.</p>
    </footer>
  );
}
