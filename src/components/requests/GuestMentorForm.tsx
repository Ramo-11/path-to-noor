"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChoiceField } from "@/components/primer/ChoiceField";
import { TextAreaField, TextField } from "@/components/primer/TextField";
import { GENDERS, isEmail, type Gender } from "@/lib/help-request-types";
import { HelpForm } from "./HelpForm";

export function GuestMentorForm() {
  const t = useTranslations("requests");
  const tMentor = useTranslations("mentor");
  const tVolunteer = useTranslations("volunteer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState<Gender | "">("");
  const [message, setMessage] = useState("");

  const issues = [
    !name.trim() && { field: "name", label: t("nameLabel"), message: t("nameError") },
    !isEmail(email) && { field: "contact", label: t("emailLabel"), message: t("emailError") },
    !gender && { field: "gender", label: tVolunteer("genderLabel"), message: t("chooseOne") },
  ].filter((issue) => issue !== false);

  return (
    <HelpForm
      kind="mentor"
      fields={{ name, contactMethod: "email", contact: email, gender, message }}
      issues={issues}
      submitLabel={tMentor("submitRequest")}
      successBody={t("mentorSuccess")}
    >
      {(errorFor) => (
        <>
          <TextField
            label={t("nameLabel")}
            autoComplete="name"
            maxLength={100}
            data-field="name"
            error={errorFor("name")}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextField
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
          <ChoiceField
            label={tVolunteer("genderLabel")}
            hint={tVolunteer("genderHint")}
            name="gender"
            options={GENDERS.map((value) => ({ value, label: tVolunteer(value) }))}
            selected={gender ? [gender] : []}
            onToggle={setGender}
            error={errorFor("gender")}
          />
          <TextAreaField
            label={tMentor("yourMessage")}
            hint={t("mentorMessageHint")}
            maxLength={2000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </>
      )}
    </HelpForm>
  );
}
