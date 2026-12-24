"use client";

import HCaptcha from "@hcaptcha/react-hcaptcha";
import { motion } from "framer-motion";
import { useRef, useState } from "react";
import { BsArrowRight, BsChevronDown } from "react-icons/bs";

import { site } from "@/lib/data";
import { fadeIn, reveal } from "@/variants";

type Fields = { name: string; email: string; phone: string; subject: string; message: string };

const EMPTY: Fields = { name: "", email: "", phone: "", subject: "", message: "" };

// Each country needs a flag in public/flags/<iso>.svg (from the country-flag-icons package, MIT).
// Only countries whose mobile numbers have 10 digits after the code, to match the 10-digit rule below.
const COUNTRIES = [
  { iso: "IN", code: "+91", name: "India" },
  { iso: "US", code: "+1", name: "United States" },
  { iso: "CA", code: "+1", name: "Canada" },
  { iso: "GB", code: "+44", name: "United Kingdom" },
  { iso: "BD", code: "+880", name: "Bangladesh" },
  { iso: "NP", code: "+977", name: "Nepal" },
  { iso: "PH", code: "+63", name: "Philippines" },
  { iso: "TR", code: "+90", name: "Turkey" },
  { iso: "EG", code: "+20", name: "Egypt" },
  { iso: "NG", code: "+234", name: "Nigeria" },
  { iso: "MX", code: "+52", name: "Mexico" },
];

const PHONE_DIGITS = 10;

// Keeps digits only, up to 10. A pasted number may include the country code or a leading 0, so drop those first.
const cleanPhone = (value: string, code: string) => {
  let digits = value.replace(/\D/g, "");
  const prefix = code.slice(1);
  if (digits.length === PHONE_DIGITS + prefix.length && digits.startsWith(prefix)) digits = digits.slice(prefix.length);
  else if (digits.length === PHONE_DIGITS + 1 && digits.startsWith("0")) digits = digits.slice(1);
  return digits.slice(0, PHONE_DIGITS);
};

const validators: Record<keyof Fields, (value: string) => boolean> = {
  name: (v) => v.trim().length >= 2,
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
  phone: (v) => !v || v.length === PHONE_DIGITS, // optional
  subject: (v) => v.trim().length >= 2,
  message: () => true, // no minimum length
};

const errorText: Record<keyof Fields, string> = {
  name: "Please enter your name.",
  email: "Please enter a valid e-mail.",
  phone: `Please enter a ${PHONE_DIGITS}-digit phone number, or leave it empty.`,
  subject: "Please add a subject.",
  message: "",
};

// Public hCaptcha site key that Web3Forms provides for free plans.
// "hCaptcha" must also be selected as the spam protection in the Web3Forms form settings,
// otherwise a bot can skip this check by calling the API directly.
const HCAPTCHA_SITE_KEY = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";

type Status = "idle" | "sending" | "sent" | "error";

// Sends through Web3Forms (https://web3forms.com), which emails the message to you.
// Until `site.web3formsKey` is set, it falls back to opening the visitor's email app.
const ContactForm = () => {
  const [form, setForm] = useState<Fields>(EMPTY);
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  // The captcha script loads only once the visitor starts using the form, to keep page load fast.
  const [captchaActive, setCaptchaActive] = useState(false);
  const [captchaReady, setCaptchaReady] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaFailed, setCaptchaFailed] = useState(false);
  const captchaRef = useRef<HCaptcha>(null);

  const errors = Object.fromEntries(
    (Object.keys(validators) as (keyof Fields)[]).map((key) => [key, submitted && !validators[key](form[key])]),
  ) as Record<keyof Fields, boolean>;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (status !== "sending") setStatus("idle");
  };

  const fullPhone = form.phone && `${country.code} ${form.phone}`;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    setSubmitted(true);
    setCaptchaActive(true);

    const isValid = (Object.keys(validators) as (keyof Fields)[]).every((key) => validators[key](form[key]));
    if (!isValid) return;

    if (!site.web3formsKey) {
      const sender = [form.email.trim(), fullPhone].filter(Boolean).join(", ");
      const body = `${form.message.trim()}\n\n— ${form.name.trim()} (${sender})`;
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(form.subject.trim())}&body=${encodeURIComponent(body)}`;
      return;
    }

    if (!captchaToken) return;

    setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: site.web3formsKey,
          subject: `Portfolio: ${form.subject.trim()}`,
          from_name: form.name.trim(),
          name: form.name.trim(),
          email: form.email.trim(),
          replyto: form.email.trim(),
          phone: fullPhone || "(not given)",
          message: form.message.trim() || "(no message)",
          "h-captcha-response": captchaToken,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setStatus("sent");
      setForm(EMPTY);
      setSubmitted(false);
    } catch {
      setStatus("error");
    } finally {
      // Each token works once, so the next message needs a new one.
      setCaptchaToken("");
      captchaRef.current?.resetCaptcha();
    }
  };

  const fieldProps = (name: keyof Fields) => ({
    name,
    value: form[name],
    onChange: handleChange,
    "aria-invalid": errors[name],
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  const fieldError = (name: keyof Fields) =>
    errors[name] && (
      <p id={`${name}-error`} className="mt-1 text-left text-sm text-red-600" role="alert">
        {errorText[name]}
      </p>
    );

  return (
    <motion.form
      variants={fadeIn("up", 0.4)}
      {...reveal}
      className="flex-1 flex flex-col gap-6 w-full mx-auto"
      onSubmit={handleSubmit}
      onFocus={() => setCaptchaActive(true)}
      autoComplete="off"
      noValidate
    >
      <div className="flex flex-col sm:flex-row gap-6 w-full">
        <div className="flex-1 min-w-0">
          <input type="text" placeholder="Name" className="input" maxLength={100} {...fieldProps("name")} />
          {fieldError("name")}
        </div>
        <div className="flex-1 min-w-0">
          <input type="email" placeholder="E-mail" className="input" maxLength={100} {...fieldProps("email")} />
          {fieldError("email")}
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-6 w-full">
        <div className="flex-1 min-w-0">
          <div className="flex gap-2">
            {/* A native select can't show images, so it sits invisibly on top of the flag and code. */}
            <div className="input relative w-28! shrink-0 pl-3! pr-3 flex items-center gap-2 focus-within:ring-2 focus-within:ring-accent focus-within:border-accent">
              <img
                src={`${process.env.NEXT_PUBLIC_BASE_PATH}/flags/${country.iso.toLowerCase()}.svg`}
                alt=""
                width={24}
                height={16}
                className="shrink-0 rounded-xs ring-1 ring-line"
              />
              <span aria-hidden>{country.code}</span>
              <BsChevronDown className="ml-auto shrink-0 text-xs" aria-hidden />
              <select
                aria-label="Country code"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                value={country.iso}
                onChange={(e) => setCountry(COUNTRIES.find(({ iso }) => iso === e.target.value) ?? COUNTRIES[0])}
              >
                {COUNTRIES.map(({ iso, code, name }) => (
                  <option key={iso} value={iso}>
                    {name} ({code})
                  </option>
                ))}
              </select>
            </div>
            <input
              type="tel"
              inputMode="numeric"
              placeholder="Phone (optional)"
              className="input min-w-0 pl-4!"
              {...fieldProps("phone")}
              onChange={(e) => {
                const phone = cleanPhone(e.target.value, country.code);
                setForm((prev) => ({ ...prev, phone }));
                if (status !== "sending") setStatus("idle");
              }}
            />
          </div>
          {fieldError("phone")}
        </div>
        <div className="flex-1 min-w-0">
          <input type="text" placeholder="Subject" className="input" maxLength={150} {...fieldProps("subject")} />
          {fieldError("subject")}
        </div>
      </div>
      <div>
        <textarea placeholder="Message..." className="textarea" rows={4} maxLength={1000} {...fieldProps("message")} />
        {fieldError("message")}
      </div>

      {site.web3formsKey && captchaActive && (
        <div className="flex flex-col items-center sm:items-start">
          <HCaptcha
            ref={captchaRef}
            sitekey={HCAPTCHA_SITE_KEY}
            reCaptchaCompat={false}
            onReady={() => setCaptchaReady(true)}
            onVerify={(token) => {
              setCaptchaToken(token);
              setCaptchaFailed(false);
            }}
            onExpire={() => setCaptchaToken("")}
            onError={() => {
              setCaptchaToken("");
              setCaptchaFailed(true);
            }}
          />
          {captchaFailed ? (
            <p className="mt-1 text-left text-sm text-red-600" role="alert">
              The captcha could not load. Please email me at {site.email}.
            </p>
          ) : !captchaReady ? (
            <p className="text-sm">Loading captcha…</p>
          ) : (
            submitted &&
            !captchaToken &&
            status !== "sending" && (
              <p className="mt-1 text-left text-sm text-red-600" role="alert">
                Please complete the captcha.
              </p>
            )
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="btn disabled:opacity-60 disabled:cursor-wait relative rounded-full bg-accent text-primary font-semibold w-42.5 px-8 transition-all duration-300 flex items-center justify-center overflow-hidden hover:bg-amber hover:shadow-[0_10px_30px_rgb(245_158_11/0.35)] group"
        >
          <span className="group-hover:-translate-y-[120%] group-hover:opacity-0 transition-all duration-500">
            Let&apos;s talk
          </span>
          <BsArrowRight
            className="-translate-y-[120%] opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 absolute text-[22px]"
            aria-hidden
          />
        </button>

        <p
          className={`text-sm text-center sm:text-left ${status === "error" ? "text-red-600" : ""}`}
          aria-live="polite"
        >
          {status === "sending" && "Sending…"}
          {status === "sent" && "Thanks! Your message has been sent. I'll get back to you soon."}
          {status === "error" && `Sorry, something went wrong. Please email me at ${site.email}.`}
        </p>
      </div>

      {site.web3formsKey && (
        <p className="text-xs text-center sm:text-left">
          Your details are sent to me by email through{" "}
          <a href="https://web3forms.com/privacy" target="_blank" rel="noreferrer noopener" className="underline">
            Web3Forms
          </a>{" "}
          and used only to reply to you. Spam protection is by{" "}
          <a href="https://www.hcaptcha.com/privacy" target="_blank" rel="noreferrer noopener" className="underline">
            hCaptcha
          </a>
          .
        </p>
      )}
    </motion.form>
  );
};

export default ContactForm;
