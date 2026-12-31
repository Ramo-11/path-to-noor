"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChoiceField } from "@/components/primer/ChoiceField";
import { TextAreaField, TextField } from "@/components/primer/TextField";
import { KIT_ITEMS, isEmail, type KitItem } from "@/lib/help-request-types";
import { HelpForm } from "./HelpForm";

export function KitForm() {
  const t = useTranslations("requests");
  const [items, setItems] = useState<KitItem[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [readingLanguage, setReadingLanguage] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");

  const issues = [
    items.length === 0 && { field: "items", label: t("itemsLabel"), message: t("itemsError") },
    !name.trim() && { field: "name", label: t("nameLabel"), message: t("nameError") },
    !isEmail(email) && { field: "contact", label: t("emailLabel"), message: t("emailError") },
    !city.trim() && { field: "city", label: t("cityLabel"), message: t("cityError") },
    !country.trim() && { field: "country", label: t("countryLabel"), message: t("countryError") },
  ].filter((issue) => issue !== false);

  return (
    <HelpForm
      kind="kit"
      fields={{
        items,
        name,
        contactMethod: "email",
        contact: email,
        readingLanguage,
        city,
        country,
        address,
        message,
      }}
      issues={issues}
      submitLabel={t("sendRequest")}
      successBody={t("kitSuccess")}
    >
      {(errorFor) => (
        <>
          <ChoiceField
            label={t("itemsLabel")}
            name="items"
            multiple
            options={KIT_ITEMS.map((value) => ({ value, label: t(`items.${value}`) }))}
            selected={items}
            onToggle={(value) =>
              setItems((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]))
            }
            error={errorFor("items")}
          />
          <TextField
            label={t("readingLanguageLabel")}
            maxLength={60}
            value={readingLanguage}
            onChange={(e) => setReadingLanguage(e.target.value)}
          />
          <div className="grid gap-6 sm:grid-cols-2">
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
            <TextField
              label={t("cityLabel")}
              autoComplete="address-level2"
              maxLength={100}
              data-field="city"
              error={errorFor("city")}
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
            <TextField
              label={t("countryLabel")}
              autoComplete="country-name"
              maxLength={100}
              data-field="country"
              error={errorFor("country")}
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            />
          </div>
          <TextAreaField
            label={t("addressLabel")}
            hint={t("addressHint")}
            autoComplete="street-address"
            maxLength={500}
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <TextAreaField
            label={t("kitMessageLabel")}
            maxLength={2000}
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </>
      )}
    </HelpForm>
  );
}
