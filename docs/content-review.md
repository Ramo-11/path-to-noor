# Lesson content: points for a scholar to review

Published 2026-09-24: 67 lessons (44 existing drafts filled in, 23 new in the Stage 3 path "Growing Deeper in Faith") in English, Arabic, and Spanish. Source files: `src/db/content/`; import with `npm run import:content` (development) or `NODE_ENV=production npm run import:content`.

## How the content was checked

- Every Quran quote was copied from the Tanzil Uthmani text (api.alquran.cloud), with Saheeh International (English), Isa García (Spanish), and al-Muyassar (Arabic explanation). An automated scan confirms every Quran string matches.
- Every hadith was fetched from the Hadith Encyclopedia (hadeethenc.com) or the standard collections, and only sahih or hasan hadith are used. Where recognized graders disagree (one grades it weak), the hadith was removed: Tirmidhi 2517 (tie your camel), Ibn Majah 3803, Nasa'i 3371, Abu Dawud 1573, Tirmidhi 413, Abu Dawud 5195 (replaced by Tirmidhi 2689), Abu Dawud 850, Tirmidhi 2499. Weak narrations were left out entirely (for example Tirmidhi 3619, Tirmidhi 3683, the weak reply to the iqamah).
- Each lesson was written by one agent and re-checked by a second, independent one.
- Contested questions show the majority view with a disclaimer at the bottom, as decided on 2026-09-24. Majority claims are backed by IslamWeb, IslamQA, and AMJA fatwas that name the majority.

## Please review

1. **Thanksgiving** (`res-celebrating-thanksgiving`): no source names a majority view, so the lesson follows the more cautious view and its disclaimer says so.
2. **Dua for deceased non-Muslim relatives** (`res-dua-non-muslim-relatives`): sources describe the ruling as consensus, so it carries no "scholars differ" disclaimer.
3. **Al-Fatiha 1:7** (`res-meaning-fatiha`): describes the qualities (knowing the truth and not following it, losing the way) rather than naming the groups al-Muyassar names, out of care for readers from Christian families.
4. **Isa's return** (`prophets-isa-maryam`): quotes only the first sentence of Bukhari 3448 / Muslim 155, marked as part of a longer hadith; the full text is linked.
5. **Relationships** (`res-relationships-outside-marriage`): for reverts dating or married to a non-Muslim, states only the agreed basics and refers them to a scholar or imam.
6. **School attributions from general fiqh knowledge**, confirmed by the reviewers against IslamWeb and Dorar: what breaks wudu (touching, spouse contact), the follower's words after ruku, ghusl on entering Islam, dua in one's own language in prayer, hand position, iqamah repetitions, Eid takbir counts.
7. **Recitation tips** in the short surah lessons (qalqalah, ghunnah, stopping rules) are standard Hafs tajweed written without a fetched source; worth a qualified reciter's glance.
8. **Applications beyond a hadith's own setting**: Bukhari 3282 (seeking refuge, said in anger) used as a general phrase; Bukhari 6069 / Muslim 2990 used to reassure new Muslims they need not disclose their past; Muslim 2552 applied to the friends of a non-Muslim parent.
9. **Own translations**: where the Hadith Encyclopedia has no Spanish (and in a few English cases), the meaning was translated by the writers and labeled; the reviewers checked them against the Arabic.
10. **Zakah**: no money figures are given for the threshold; learners are pointed to their local masjid.

## Video curriculum (added 2026-10-17)

60 YouTube videos from Omar's curriculum sheet, approved by Omar as is, including the madhhab and Sunni and Shia talks. 25 sit in a "Watch" section at the end of the matching lesson; 32 are their own video lessons in seven new steps (`watch-*` files). The videos are in English for all three languages. Not added: the curriculum's "Why your dua may feel unanswered" (Omar Suleiman, APMbmqtV5nI), removed from YouTube, and "Advice to new reverts" (Mufti Menk), already on the site as `res-video-advice-reverts`.

## Lighter, visual lessons (2026-10-17)

All 67 teaching lessons were restructured in English, Arabic, and Spanish into shorter text with visual blocks; optional depth moved into closed "more" sections. A script confirmed every Quran and hadith quote, citation, and phrase card is unchanged. Points worth a scholar's glance:

1. **Paraphrased hadith lines** now sit in timeline or fact cards: the Prophet asking Abu Bakr to lead the prayer, Umar's dua, Khadijah's greeting from Allah, fact cards in `seerah-his-character`, and the Tirmidhi 2689 greeting rewards as a flow in `res-meaning-mashallah`.
2. **New two-column summaries** built from the lessons' own sentences: who the Prophet is and is not (`res-meaning-shahadah`), "Christians believe" beside "The Quran teaches" on the crucifixion (`prophets-isa-maryam`), wudu before touching the mushaf (`quran-reading-as-new-muslim`), zakah below and above the nisab (`res-meaning-five-pillars`), Eid extra takbir counts (`res-eid-prayer`).
3. **`res-taharah`**: the main text now says "the believer never becomes impure" with the Abu Hurayrah narration and citation inside the closed section.
4. **`res-prayer-parts`**: several steps were merged; the "be at ease in each position" hadith moved into the closed section while the key point still refers to it.
5. **Whole-verse cards** added for Ayat al-Kursi (2:255) and the end of Al-Baqarah (2:285, 2:286), joined from the existing split cards, to carry recitation audio.
6. **Audio**: Quran recitation is Mishary Alafasy (everyayah.com). Dhikr, duas, and hadith phrases use an AI Arabic voice, checked by transcription; a native speaker should still listen to them once.

## New tracks: Discover Islam and Walk with a new Muslim (2026-10-24)

Two new paths in English, Arabic, and Spanish. "Discover Islam" (9 `discover-*` lessons) is for non-Muslims who are curious; "Walk with a new Muslim" (6 `mentor-*` lessons) prepares Muslims to volunteer as mentors. Each lesson was written by one agent and re-checked by a second, independent one: every Quran quote re-fetched from api.alquran.cloud, every hadith from hadeethenc.com (all graded sahih). Saheeh International's dashes became commas or the quote ends before the dash, as in earlier lessons. Al-Ikhlas and 1:5 carry Alafasy recitation; the shahada card uses the AI voice. Points worth a scholar's glance:

1. **Shahada needs no witness** (`discover-becoming-muslim`): treated as consensus with no "scholars differ" note, based on IslamQA 49715 and SeekersGuidance.
2. **Sins forgiven on entering Islam** (Muslim 121, `discover-becoming-muslim`): the lesson says sins before Islam are forgiven; whether to add that rights owed to people remain.
3. **Khalid Yasin, "The Purpose of Life" part 1** (`discover-purpose-of-life`, youtube.com/watch?v=Zor1et-rT8c): speaker suitability; the talk itself was not reviewed.
4. **Claims stated as Muslim belief without a verse**: earlier scriptures changed over time (`discover-one-message`); Arabic-speaking Christians also say "Allah", softened (`discover-meaning-of-islam`).
5. **History and Quran facts without a fetched source**: the Prophet's dates (570, 595, 610, 622, 632, given as approximate), the compilation under Abu Bakr and Uthman paraphrased from Bukhari 4986/4987, longest and shortest surahs, "millions of huffaz", the Quran text matching worldwide apart from recognized readings.
6. **Jesus and Mary** (`discover-jesus-in-islam`): the crucifixion (4:157) and divinity differences stated calmly with fetched verses; check the tone for Christian readers.
7. **Mentor guidance** (`mentor-*`): same-gender one-to-one mentoring is presented as this site's practice, not a ruling; no fatwas, refer to a scholar; name and dress changes not rushed; holiday and family traditions deferred to a scholar or imam; general safety advice (emergency services, self-harm).

## Pre-launch review (2026-12-31)

All 290 Quran quotes in the three languages were compared by script with Saheeh International, Isa García and the Uthmani text, and all 390 hadith references in the English lessons with an offline copy of the collections (text, number and grade).

Fixed in English, Arabic and Spanish where the error was there:

1. **Three Quran quotes cut in the middle of a sentence**: 65:3 (`res-meaning-tawakkul`), 60:8 (`res-non-muslim-holidays`) and 59:7 (`hadith-what-is-sunnah`). English only; now quoted to the end of the sentence.
2. **Recitation in Fajr** (`res-recite-ikhlaas`): read as if Fajr had a third and fourth rak'ah. Now says Fajr has only two, with a surah after Al-Fatiha in both (Bukhari 776, Muslim 451).
3. **When the tashahhud is said** (`res-recite-tahiyyaat`): said "every sitting", which clashed with the sitting between the two prostrations in `res-prayer-parts`. English and Spanish.
4. **Barak Allahu lak or fik** (`res-meaning-mashallah`): the summary used a different phrase from the one the lesson teaches. The source for Tirmidhi 2689 now opens sunnah.com instead of a raw data file.
5. **"The five beliefs"**: the first step of First Steps in Islam said five; the lessons teach six pillars of faith.

Left as they are, for a scholar to decide:

1. **Tirmidhi 3426** (dua when leaving home, `res-meaning-tawakkul`): sahih according to al-Albani (Abu Dawud 5095), weak in the Darussalam edition of Tirmidhi. Our own rule removes a hadith when a recognized grader calls it weak.
2. **Wiping the ears** (`res-how-to-wudu`): the steps do not mention it. Most scholars hold it is a sunnah and the wudu is valid without it; the Hanbali school holds it is required (IslamQA, https://qaf.ai/passages/6eff6b04-2021-5ccc-9676-c23ce52f5c5c). Suggestion: add it as a sunnah.
3. **"You can begin praying now, as best you can"** (`/first-30-days`): new wording, based on `res-meaning-five-pillars` (Bukhari 7288, Muslim 1337).
4. **Order of the checklist**: shahada, wudu, prayer times, the prayer, Al-Fatiha, a mentor, the five pillars, then prayer words, belief and daily life.

## Videos (2026-12-31)

All 71 YouTube videos and 3 playlists were checked with YouTube's own embed service. Three could not be played and were replaced. The replacements were chosen from title, speaker and description; nobody has watched them in full yet.

| Lesson | Was | Now |
|---|---|---|
| `watch-why-bad-things-happen` | Dr. Omar Suleiman, removed from YouTube | Dr. Omar Suleiman, Yaqeen Institute, "Why Is There So Much Suffering in The World?" (K3THcRB1HHo) |
| `res-video-salah-with-meaning` | Private video | Iqbal Nasim, Islam Channel, "How to pray in Islam" (57mvyD9Rk1U) |
| `res-video-wudu` | Facebook link that cannot play on the site | Majed Mahmoud, "How to Make Wudu, Step by Step" (P29LMOHhpjE) |

The 13 older `res-video-*` lessons had English titles only. They now have content files with titles and text in all three languages.
