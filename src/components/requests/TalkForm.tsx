"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChoiceField } from "@/components/primer/ChoiceField";
import { TextAreaField, TextField } from "@/components/primer/TextField";
import {
  CONTACT_METHODS,
  SPEAK_WITH,
  isEmail,
  isPhone,
  type ContactMethod,
  type SpeakWith,
} from "@/lib/help-request-types";
import { HelpForm } from "./HelpForm";

const INTENTS = ["islam", "talk"] as const;
type Intent = (typeof INTENTS)[number];

export function TalkForm() {
  const t = useTranslations("requests");
  const [intent, setIntent] = useState<Intent | "">("");
  const [name, setName] = useState("");
  const [method, setMethod] = useState<ContactMethod>("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [speakWith, setSpeakWith] = useState<SpeakWith>("any");
  const [message, setMessage] = useState("");

  const byEmail = method === "email";
  const contact = byEmail ? email : phone;
  const issues = [
    !intent && { field: "intent", label: t("intentLabel"), message: t("chooseOne") },
    !name.trim() && { field: "name", label: t("callYouLabel"), message: t("callYouError") },
    byEmail && !isEmail(email) && { field: "contact", label: t("emailLabel"), message: t("emailError") },
    !byEmail && !isPhone(phone) && { field: "contact", label: t("phoneLabel"), message: t("phoneError") },
  ].filter((issue) => issue !== false);

  return (
    <HelpForm
      kind={intent}
      fields={{ name, contactMethod: method, contact, speakWith, message }}
      issues={issues}
      submitLabel={t("sendPrivately")}
      successBody={t("talkSuccess")}
    >
      {(errorFor) => (
        <>
          <ChoiceField
            label={t("intentLabel")}
            name="intent"
            options={INTENTS.map((value) => ({ value, label: t(`intent.${value}`) }))}
            selected={intent ? [intent] : []}
            onToggle={setIntent}
            error={errorFor("intent")}
          />
          <TextField
            label={t("callYouLabel")}
            hint={t("callYouHint")}
            autoComplete="given-name"
            maxLength={100}
            data-field="name"
            error={errorFor("name")}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <ChoiceField
            label={t("methodLabel")}
            name="method"
            options={CONTACT_METHODS.map((value) => ({ value, label: t(`method.${value}`) }))}
            selected={[method]}
            onToggle={setMethod}
          />
          {byEmail ? (
            <TextField
              key="email"
              label={t("emailLabel")}
              type="email"
              inputMode="email"
              autoComplete="email"
              dir="ltr"
              maxLength={254}
              data-field="contact"
              error={errorFor("contact")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          ) : (
            <TextField
              key="phone"
              label={t("phoneLabel")}
              hint={t("phoneHint")}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              maxLength={30}
              data-field="contact"
              error={errorFor("contact")}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          )}
          <ChoiceField
            label={t("speakWithLabel")}
            name="speakWith"
            options={SPEAK_WITH.map((value) => ({ value, label: t(`speakWith.${value}`) }))}
            selected={[speakWith]}
            onToggle={setSpeakWith}
          />
          <TextAreaField
            label={t("talkMessageLabel")}
            hint={t("talkMessageHint")}
            maxLength={2000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </>
      )}
    </HelpForm>
  );
}
