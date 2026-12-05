-- =============================================================================
-- HARE KRISHNA TEMPLE TIRUNELVELI - SEED DATA
-- Authentic temple timings, Sunday Love Feast schedule, Srila Prabhupada text,
-- contact details, and initial class descriptions.
-- Note: No fabricated festival dates or teacher names are included.
-- =============================================================================

USE hare_krishna_temple_tirunelveli;

-- 1. Daily Darshan Timings
INSERT INTO darshan_timings (session_key, title_en, title_ta, start_time, end_time, note_en, note_ta, is_active)
VALUES
  (
    'morning',
    'Morning Schedule – Daily',
    'காலை தரிசன நேரம் – தினசரி',
    '04:30:00',
    '09:00:00',
    'Timings may change during special festivals or temple events. Please check announcements for updates.',
    'சிறப்பு திருவிழாக்கள் அல்லது கோவில் நிகழ்ச்சிகளின்போது நேரங்கள் மாறலாம். புதுப்பிக்கப்பட்ட அறிவிப்புகளைப் பார்க்கவும்.',
    TRUE
  ),
  (
    'evening',
    'Evening Schedule – Daily',
    'மாலை தரிசன நேரம் – தினசரி',
    '18:00:00',
    '20:00:00',
    'Timings may change during special festivals or temple events. Please check announcements for updates.',
    'சிறப்பு திருவிழாக்கள் அல்லது கோவில் நிகழ்ச்சிகளின்போது நேரங்கள் மாறலாம். புதுப்பிக்கப்பட்ட அறிவிப்புகளைப் பார்க்கவும்.',
    TRUE
  )
ON DUPLICATE KEY UPDATE
  title_en = VALUES(title_en),
  title_ta = VALUES(title_ta),
  start_time = VALUES(start_time),
  end_time = VALUES(end_time),
  note_en = VALUES(note_en),
  note_ta = VALUES(note_ta);

-- 2. Sunday Love Feast Program Schedule (seed only if empty)
INSERT INTO sunday_programs (section, program_time, title_en, title_ta, description_en, description_ta, is_prasadam, sort_order, is_active)
SELECT * FROM (
  SELECT 'morning' AS section, '04:30:00' AS program_time, 'Mangala Arati' AS title_en, 'மங்கள ஆரத்தி' AS title_ta,
         'Auspicious early morning worship and devotional prayers before the Deities.' AS description_en,
         'அதிகாலை மங்களகரமான திருவாராதனை மற்றும் தெய்வ தரிசனப் பிரார்த்தனைகள்.' AS description_ta,
         FALSE AS is_prasadam, 1 AS sort_order, TRUE AS is_active
  UNION ALL
  SELECT 'morning', '05:00:00', 'Tulsi Arati', 'துளசி ஆரத்தி',
         'Devotional worship and circumambulation of sacred Śrīmatī Tulasī Devī.',
         'புனித துளசி தேவிக்கான ஆரத்தி மற்றும் வலம் வருதல்.',
         FALSE, 2, TRUE
  UNION ALL
  SELECT 'morning', '07:15:00', 'Darshan Arati', 'தரிசன ஆரத்தி',
         'Morning Darshan of the adorned Deities accompanied by devotional kirtan.',
         'அலங்கரிக்கப்பட்ட தெய்வங்களின் காலை தரிசனம் மற்றும் கீர்த்தனை.',
         FALSE, 3, TRUE
  UNION ALL
  SELECT 'morning', '07:30:00', 'Śrīla Prabhupāda Guru Puja', 'ஸ்ரீல பிரபுபாதர் குரு பூஜை',
         'Respectful worship and offerings to His Divine Grace Śrīla Prabhupāda.',
         'தெய்வத்திரு ஸ்ரீல பிரபுபாதருக்கு மரியாதை மற்றும் குரு பூஜை.',
         FALSE, 4, TRUE
  UNION ALL
  SELECT 'morning', '08:00:00', 'Śrīmad-Bhāgavatam Class', 'ஸ்ரீமத் பாகவத வகுப்பு',
         'Scriptural discourse and reflections on the verses of Śrīmad-Bhāgavatam.',
         'ஸ்ரீமத் பாகவதத்தின் ஸ்லோகங்கள் மற்றும் ஆன்மிக விளக்கவுரை.',
         FALSE, 5, TRUE
  UNION ALL
  SELECT 'morning', '09:00:00', 'Prasadam', 'பிரசாதம்',
         'Sanctified vegetarian food offered to Lord Kṛṣṇa served to all devotees.',
         'பகவான் கிருஷ்ணருக்கு நைவேத்தியம் செய்யப்பட்ட புனித பிரசாத விநியோகம்.',
         TRUE, 6, TRUE
  UNION ALL
  SELECT 'evening', '18:30:00', 'Tulsi Arati', 'துளசி ஆரத்தி',
         'Evening devotional worship and prayers to sacred Tulasī Devī.',
         'மாலை நேர புனித துளசி தேவி ஆரத்தி மற்றும் பிரார்த்தனை.',
         FALSE, 1, TRUE
  UNION ALL
  SELECT 'evening', '19:00:00', 'Sandhya Arati', 'சந்தியா ஆரத்தி',
         'Vibrant evening arati and congregational Hari-nāma kirtan.',
         'மாலை நேர சந்தியா ஆரத்தி மற்றும் கூட்டு ஹரிநாம கீர்த்தனை.',
         FALSE, 2, TRUE
  UNION ALL
  SELECT 'evening', '19:30:00', 'Bhagavad Gita Class', 'பகவத் கீதை வகுப்பு',
         'Interactive discourse on the timeless teachings of Bhagavad-gītā As It Is.',
         'பகவத் கீதை உண்மையுருவின் காலத்தால் அழியாத உபதேசங்கள் குறித்த வகுப்பு.',
         FALSE, 3, TRUE
  UNION ALL
  SELECT 'evening', '20:30:00', 'Prasadam', 'பிரசாதம்',
         'Sunday Love Feast sanctified Krishna prasadam served with devotion.',
         'ஞாயிற்றுக்கிழமை அன்பு விருந்து புனித கிருஷ்ண பிரசாதம்.',
         TRUE, 4, TRUE
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM sunday_programs LIMIT 1);

-- 3. Spiritual Classes (General core categories; day/time/teacher left NULL unless set by admin)
INSERT INTO spiritual_classes (title_en, title_ta, category, description_en, description_ta, schedule_day_en, schedule_day_ta, schedule_time, teacher_name_en, teacher_name_ta, is_published, sort_order)
SELECT * FROM (
  SELECT
    'Śrīmad-Bhāgavatam Class' AS title_en,
    'ஸ்ரீமத் பாகவதம் வகுப்பு' AS title_ta,
    'srimad_bhagavatam' AS category,
    'Regular verse-by-verse study and discussion of Śrīmad-Bhāgavatam based on the authentic purports of His Divine Grace A.C. Bhaktivedanta Swami Śrīla Prabhupāda.' AS description_en,
    'தெய்வத்திரு ஏ.சி. பக்திவேதாந்த சுவாமி ஸ்ரீல பிரபுபாதரின் விளக்கவுரைகளின் அடிப்படையில் ஸ்ரீமத் பாகவதத்தின் ஸ்லோகங்களை முறையாகக் கற்கும் வகுப்பு.' AS description_ta,
    NULL AS schedule_day_en,
    NULL AS schedule_day_ta,
    NULL AS schedule_time,
    NULL AS teacher_name_en,
    NULL AS teacher_name_ta,
    TRUE AS is_published,
    1 AS sort_order
  UNION ALL
  SELECT
    'Bhagavad Gita Class',
    'பகவத் கீதை வகுப்பு',
    'bhagavad_gita',
    'Practical spiritual wisdom from Bhagavad-gītā As It Is for cultivating peace, purpose, and devotion to Lord Kṛṣṇa in daily life.',
    'அன்றாட வாழ்வில் அமைதி, நோக்கம் மற்றும் பகவான் கிருஷ்ணரிடம் பக்தியை வளர்ப்பதற்கான பகவத் கீதை உண்மையுருவின் ஆன்மிக போதனைகள்.',
    NULL, NULL, NULL, NULL, NULL, TRUE, 2
  UNION ALL
  SELECT
    'Spiritual Discussions',
    'ஆன்மிக கலந்துரையாடல்கள்',
    'spiritual_discussion',
    'Open question-and-answer sessions exploring Vaiṣṇava philosophy, mantra meditation, and devotional living in a welcoming temple atmosphere.',
    'வைணவ தத்துவம், நாம ஜபம் மற்றும் பக்தி வாழ்க்கை முறைகள் குறித்த கேள்வி-பதில் மற்றும் ஆன்மிக கலந்துரையாடல் நிகழ்வுகள்.',
    NULL, NULL, NULL, NULL, NULL, TRUE, 3
  UNION ALL
  SELECT
    'Devotional Learning Programs',
    'பக்தி கற்றல் நிகழ்ச்சிகள்',
    'devotional_learning',
    'Structured programs introducing newcomers, youth, and families to kirtan, Vaiṣṇava etiquette, and foundational teachings of Krishna consciousness.',
    'புதியவர்கள், இளைஞர்கள் மற்றும் குடும்பங்களுக்கான கீர்த்தனை, வைணவ ஒழுக்கம் மற்றும் கிருஷ்ண பக்தியின் அடிப்படைகளை அறிமுகப்படுத்தும் கற்றல் நிகழ்ச்சிகள்.',
    NULL, NULL, NULL, NULL, NULL, TRUE, 4
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM spiritual_classes LIMIT 1);

-- 4. Srila Prabhupada Complete Biography & Philosophical Content
INSERT INTO prabhupada_content (id, subtitle_en, subtitle_ta, heading_en, heading_ta, biography_en, biography_ta, portrait_url, is_published)
VALUES (
  1,
  'Founder-ācārya of International Society for Krishna Consciousness',
  'அகில உலக கிருஷ்ண பக்தி இயக்கத்தின் ஸ்தாபக ஆச்சாரியர்',
  'Śrīla Prabhupāda',
  'ஸ்ரீல பிரபுபாதர்',
  CONCAT(
    'The honorific title Prabhupāda is properly used for designating those very great spiritual masters who have made an outstanding contribution of literature or preaching to the world. Examples are Śrīla Rūpa Gosvami Prabhupāda, Śrīla Jīva Gosvami Prabhupāda, and Śrīla Bhaktisiddhānta Sarasvati Goswami Prabhupāda.', '\n\n',
    'When members of ISKCON speak of “Srila Prabhupada,” they refer to His Divine Grace A.C. Bhaktivedanta Swami Prabhupada. A.C. Bhaktivedanta Swami is correctly addressed as Srila Prabhupada because he occupies a unique position in the religious history of the world.', '\n\n',
    'In Śrīmad-Bhāgavatam (1.5.11), Vyāsadeva states that the Bhāgavatam “is meant to bring about a revolution in the impious life of a misdirected civilization.” This statement clearly refers to the preaching mission heralded by Śrīla A.C. Bhaktivedanta Swami Prabhupāda, whose purports on Śrīmad-Bhāgavatam, composed five thousand years after Śrīla Vyāsadeva’s compilation of the Bhāgavatam, have become the most important contribution for the revolutionary respiritualization of the entire human society, which was lost in the darkness of materialism.', '\n\n',
    'Lord Caitanya Mahāprabhu also predicted that His holy name would be broadcast in every town and village of the world. Ācāryas of His sampradāya predicted that the spread of Kṛṣṇa consciousness would usher in a ten-thousand year Golden Age within the dark age of Kali. And in Caitanya Mangala, Locana dāsa Ṭhākura foretold that a great senapati (military general) would appear to widely and powerfully preach Lord Caitanya’s message. That confidential task of spreading Kṛṣṇa consciousness all over the world was entrusted to His Divine Grace A.C. Bhaktivedanta Swami Prabhupāda.', '\n\n',
    'Śrī Caitanya-caritāmṛta confirms that unless one is specifically empowered by Kṛṣṇa, he cannot infuse Kṛṣṇa consciousness into the hearts of the masses. Bhaktivinoda Ṭhākura, a great Vaiṣṇava ācārya who appeared in the nineteenth century, predicted that very soon a great personality would appear and spread Kṛṣṇa consciousness all over the world. That person is clearly His Divine Grace A.C. Bhaktivedanta Swami Prabhupāda.', '\n\n',
    'Bhaktivinoda Ṭhākura also said that the greatness of a Vaiṣṇava can be understood by seeing how many nondevotees he converts to Vaiṣṇavism. To bring even a highly qualified person to Kṛṣṇa consciousness is difficult, but Śrīla Prabhupāda was so empowered by Kṛṣṇa that he went amongst the most unlikely candidates — the hedonistic youth of the Western countries — and made devotees by the thousands. No one can fully understand the extraordinary task Śrīla Prabhupāda performed. He went alone amongst persons with no standard of Vedic culture, persons brought up in a society which vigorously promotes meat-eating, illicit sex, gambling, and intoxication. They had no idea how to receive a sādhu and were almost completely disqualified as candidates for spiritual life.', '\n\n',
    'Śrīla Prabhupāda not only entered amongst such people, but gradually managed to train many of them to the extent that now they are accepted everywhere as first-class Vaiṣṇavas and preachers, qualified to impart Kṛṣṇa consciousness to others.', '\n\n',
    'In India’s recent history, there were certainly many Vaiṣṇavas who were devoted, learned, and renounced. However, the fact remains that only Śrīla Prabhupāda was sufficiently qualified to spread Kṛṣṇa consciousness all over the world. Only he had sufficient faith in the instructions of Lord Caitanya, the order of his spiritual master, and the holy name of Kṛṣṇa to seriously attempt spreading Kṛṣṇa consciousness outside of India. Only he had enough compassion and vision to preach the message of Lord Caitanya to those who most needed it. Only one of the topmost confidential devotees of Kṛṣṇa could perform such an extraordinary task. By his unparalleled achievements, it is clear that Śrīla Prabhupāda occupies a unique position in the history of Vaiṣṇavism.', '\n\n',
    'Śrīla Prabhupāda was empowered to spread Kṛṣṇa consciousness in a practical and straightforward way, just suitable for the modern world. Without changing or compromising the teachings of Kṛṣṇa consciousness even slightly, he presented its esoteric truths in a clear and intelligible manner, suitable for both the layman and the scholar.', '\n\n',
    'Śrīla Prabhupāda personally oversaw the expansion and development of ISKCON. He personally set up the programs which were to form the basis of ISKCON’s continued expansion: production and distribution of transcendental books, harināma-sankirtana parties, temples, āśrams, prasāda distribution, transcendental farm communities, gurukulas, preaching to scientists and scholars, and so on.', '\n\n',
    'Śrīla Prabhupāda personally gave detailed directions about every aspect of Kṛṣṇa consciousness: how to worship Deities, how to conduct sādhana, how to preach, how to wear a dhoti, how to cook for Kṛṣṇa, how to chant mantras, and so forth. Śrīla Prabhupāda is thus the founder-ācārya of ISKCON. Whatever standards and instructions comprise ISKCON have come from him. Therefore Śrīla Prabhupāda will always remain the preeminent śikṣā-guru and ācārya of ISKCON.', '\n\n',
    'Both scripture and tradition offer various approaches to Kṛṣṇa consciousness, but followers of Śrīla Prabhupāda execute Kṛṣṇa consciousness as he showed them, knowing that Śrīla Prabhupāda, as a faithful follower of his guru and the previous ācāryas, presented Kṛṣṇa consciousness in the best way for the modern age.', '\n\n',
    'Śrīla Prabhupāda’s success is itself proof that his endeavors are approved, ordained, and blessed by the Supreme Lord Kṛṣṇa Himself.', '\n\n',
    'Śrīla Prabhupāda gave many instructions, but certain ones are absolutely necessary for initiated disciples to follow if they claim to be genuine and serious followers of Prabhupāda. For instance, Śrīla Prabhupāda demanded that initiated devotees rise by 4.00 a.m., attend mangala-āratī, chant at least sixteen rounds of the mahā-mantra every day, and undeviatingly follow the four regulative principles.', '\n\n',
    'All such standards that Śrīla Prabhupāda clearly defined are the standards to be followed in ISKCON. A rightly situated, successful follower of Śrīla Prabhupāda is simply a faithful standard-bearer. He does not try to change or interpret the standards and programs given by Prabhupāda, for he knows that whatever Śrīla Prabhupāda has given us is perfect and complete for the respiritualization of the entire human society — not only for the present, but for the next ten thousand years.'
  ),
  CONCAT(
    'உலகிற்கு உயர்ந்த ஆன்மிக இலக்கியங்களை வழங்கிய அல்லது ஆன்மிகப் பிரச்சாரத்தில் ஈடு இணையற்ற பங்களிப்பைச் செய்த மாபெரும் ஆன்மிக குருமார்களைக் குறிப்பிடுவதற்கு "பிரபுபாதர்" என்ற மரியாதைக்குரிய பட்டம் முறையாகப் பயன்படுத்தப்படுகிறது. ஸ்ரீல ரூப கோசுவாமி பிரபுபாதர், ஸ்ரீல ஜீவ கோசுவாமி பிரபுபாதர் மற்றும் ஸ்ரீல பக்திசித்தாந்த சரஸ்வதி கோசுவாமி பிரபுபாதர் ஆகியோர் இதற்குச் சான்றாவர்.', '\n\n',
    'அகில உலக கிருஷ்ண பக்தி இயக்கத்தின் (ISKCON) உறுப்பினர்கள் "ஸ்ரீல பிரபுபாதர்" என்று குறிப்பிடும்போது, அவர்கள் தெய்வத்திரு ஏ.சி. பக்திவேதாந்த சுவாமி பிரபுபாதரையே குறிக்கின்றனர். உலக மத வரலாற்றில் ஒரு தனித்துவமான இடத்தைப் பெற்றிருப்பதால், ஏ.சி. பக்திவேதாந்த சுவாமி "ஸ்ரீல பிரபுபாதர்" என அழைக்கப்படுவது முற்றிலும் பொருத்தமானதாகும்.', '\n\n',
    'ஸ்ரீமத் பாகவதத்தில் (1.5.11), ஸ்ரீல வியாசதேவர், பாகவதம் "தவறான வழியில் செல்லும் நாகரிகத்தின் அதர்ம வாழ்க்கையில் ஒரு புரட்சியை ஏற்படுத்தக் கூடியது" என்று குறிப்பிடுகிறார். ஸ்ரீல வியாசதேவர் பாகவதத்தைத் தொகுத்த ஐயாயிரம் ஆண்டுகளுக்குப் பிறகு, ஸ்ரீல ஏ.சி. பக்திவேதாந்த சுவாமி பிரபுபாதரால் எழுதப்பட்ட ஸ்ரீமத் பாகவத விளக்கவுரைகள், பௌதிகத்தின் இருளில் மூழ்கியிருந்த முழு மனித சமுதாயத்தையும் புரட்சிகரமாக மீண்டும் ஆன்மிகமயமாக்குவதற்கான மிக முக்கிய பங்களிப்பாக மாறியுள்ளன. இந்தக் கூற்று ஸ்ரீல பிரபுபாதர் முன்னெடுத்த பிரச்சாரப் பணியையே தெளிவாகக் குறிக்கிறது.', '\n\n',
    'உலகின் ஒவ்வொரு நகரத்திலும் கிராமத்திலும் தமது திருநாமம் ஒலிக்கும் என்று ஸ்ரீ சைதன்ய மஹாபிரபு முன்னறிவித்தார். அவரது சம்பிரதாயத்தைச் சேர்ந்த ஆச்சாரியர்கள், கிருஷ்ண பக்தியின் பரவலானது கலியுகத்தின் இருண்ட காலத்திற்குள் பத்தாயிரம் ஆண்டுகள் நீடிக்கும் ஒரு பொற்காலத்தைத் தொடங்கி வைக்கும் என்று கணித்திருந்தனர். மேலும் சைதன்ய மங்களம் என்ற நூலில், லோசன தாஸ தாகூர், ஸ்ரீ சைதன்யரின் செய்தியைப் பரவலாகவும் வலிமையாகவும் பிரச்சாரம் செய்ய ஒரு மாபெரும் சேனாதிபதி தோன்றுவார் என்று முன்னுரைத்திருந்தார். உலகம் முழுவதும் கிருஷ்ண பக்தியைப் பரப்பும் அந்த அந்தரங்கப் பணி தெய்வத்திரு ஏ.சி. பக்திவேதாந்த சுவாமி பிரபுபாதரிடம் ஒப்படைக்கப்பட்டது.', '\n\n',
    'பகவான் கிருஷ்ணரால் சிறப்பாக சக்தியளிக்கப்பட்டவரால் மட்டுமே பொதுமக்களின் இதயங்களில் கிருஷ்ண பக்தியைப் பதிய வைக்க முடியும் என்பதை ஸ்ரீ சைதன்ய சரிதாம்ருதம் உறுதிப்படுத்துகிறது. பத்தொன்பதாம் நூற்றாண்டில் தோன்றிய மாபெரும் வைணவ ஆச்சாரியரான ஸ்ரீல பக்திவினோத தாகூர், மிக விரைவில் ஒரு மாபெரும் ஆளுமை தோன்றி உலகம் முழுவதும் கிருஷ்ண பக்தியைப் பரப்புவார் என்று கணித்திருந்தார். அந்த மாபெரும் ஆளுமை தெய்வத்திரு ஏ.சி. பக்திவேதாந்த சுவாமி பிரபுபாதரே என்பது தெளிவாகிறது.', '\n\n',
    'எத்தனை பக்தியற்றவர்களை ஒரு வைணவராக மாற்றுகிறார் என்பதைக் கொண்டே ஒரு வைணவரின் மேன்மையை உணர முடியும் என்றும் பக்திவினோத தாகூர் கூறியுள்ளார். உயர்ந்த தகுதி வாய்ந்த ஒருவரைக் கூட கிருஷ்ண பக்திக்குக் கொண்டு வருவது கடினமானதாகும்; ஆனால் ஸ்ரீல பிரபுபாதர் கிருஷ்ணரால் அளப்பரிய சக்தியளிக்கப்பட்டவராக இருந்ததால், மிகக் குறைந்த தகுதியுடையவர்களாகக் கருதப்பட்ட மேற்கத்திய நாடுகளின் புலன் இன்பத்தில் மூழ்கியிருந்த இளைஞர்கள் மத்தியிலும் தனித்துச் சென்று ஆயிரக்கணக்கானவர்களைப் பக்தர்களாக மாற்றினார். ஸ்ரீல பிரபுபாதர் ஆற்றிய அந்த அசாதாரணப் பணியை யாராலும் முழுமையாகப் புரிந்து கொள்ள இயலாது. வேத கலாச்சாரத்தின் எந்த நெறிமுறையும் இல்லாத, மாமிசம் உண்ணுதல், தகாத உறவு, சூதாட்டம் மற்றும் போதைப் பொருட்களைத் தீவிரமாக ஊக்குவித்த ஒரு சமுதாயத்தில் வளர்ந்த மக்களிடையே அவர் தனியாகச் சென்றார். ஒரு சாதுவை எவ்வாறு வரவேற்க வேண்டும் என்று கூட அறியாத அவர்களிடம், ஆன்மிக வாழ்க்கைக்கான தகுதி ஏறக்குறைய முற்றிலுமாக இல்லாத நிலையிலும் அவர் சென்றார்.', '\n\n',
    'ஸ்ரீல பிரபுபாதர் அத்தகைய மக்களிடையே சென்றது மட்டுமல்லாமல், அவர்களில் பலரைப் படிப்படியாகப் பயிற்றுவித்து, இன்று எங்கும் முதல் தர வைணவர்களாகவும், மற்றவர்களுக்குக் கிருஷ்ண பக்தியைப் போதிக்கத் தகுதி பெற்ற பிரச்சாரகர்களாகவும் ஏற்றுக்கொள்ளப்படும் அளவிற்கு உயர்த்தினார்.', '\n\n',
    'இந்தியாவின் அண்மைக் கால வரலாற்றில் பக்தியும், புலமையும், துறவும் கொண்ட பல வைணவர்கள் நிச்சயமாக இருந்தனர். இருப்பினும், உலகம் முழுவதும் கிருஷ்ண பக்தியைப் பரப்புவதற்கான முழுத் தகுதியைப் பெற்றிருந்தவர் ஸ்ரீல பிரபுபாதர் மட்டுமே என்பது மறுக்க முடியாத உண்மையாகும். இந்தியாவிற்கு வெளியே கிருஷ்ண பக்தியைப் பரப்பும் முயற்சியில் தீவிரமாக ஈடுபடுவதற்கு, ஸ்ரீ சைதன்ய மஹாபிரபுவின் உபதேசங்கள், தமது ஆன்மிக குருவின் கட்டளை மற்றும் கிருஷ்ணரின் திருநாமத்தின் மீது உறுதியான நம்பிக்கையை அவர் மட்டுமே கொண்டிருந்தார். ஸ்ரீ சைதன்யரின் செய்தி யாருக்கு மிகவும் தேவையோ அவர்களுக்கு அதைப் போதிக்கும் அளப்பரிய கருணையும் தொலைநோக்கும் அவரிடம் மட்டுமே இருந்தன. கிருஷ்ணரின் மிக உயர்ந்த அந்தரங்க பக்தர்களில் ஒருவரால் மட்டுமே இத்தகைய அசாதாரணப் பணியைச் செய்ய முடியும். அவரது இணையற்ற சாதனைகளின் மூலம், வைணவ வரலாற்றில் ஸ்ரீல பிரபுபாதர் ஒரு தனித்துவமான இடத்தைப் பெற்றுள்ளார் என்பது தெளிவாகிறது.', '\n\n',
    'நவீன உலகிற்கு ஏற்றவாறு, நடைமுறைக்கு உகந்த மற்றும் நேரடியான முறையில் கிருஷ்ண பக்தியைப் பரப்புவதற்கு ஸ்ரீல பிரபுபாதர் சக்தியளிக்கப்பட்டிருந்தார். கிருஷ்ண பக்தியின் உபதேசங்களைச் சிறிதும் மாற்றாமலோ சமரசம் செய்யாமலோ, அதன் ஆழ்ந்த ஆன்மிக உண்மைகளைச் சாதாரண மக்களுக்கும் அறிஞர்களுக்கும் எளிதில் புரியும் வண்ணம் தெளிவாக எடுத்துரைத்தார்.', '\n\n',
    'இஸ்கான் (ISKCON) இயக்கத்தின் விரிவாக்கத்தையும் வளர்ச்சியையும் ஸ்ரீல பிரபுபாதர் நேரடியாகக் கண்காணித்தார். இஸ்கானின் தொடர்ச்சியான வளர்ச்சிக்கு அடிப்படையாக அமையும் திட்டங்களை அவரே நேரில் நிறுவினார்: ஆன்மிக நூல்களைத் தயாரித்து விநியோகித்தல், ஹரிநாம சங்கீர்த்தனக் குழுக்கள், திருக்கோவில்கள், ஆசிரமங்கள், பிரசாத விநியோகம், ஆன்மிக வேளாண் சமூகங்கள், குருகுலங்கள், விஞ்ஞானிகள் மற்றும் அறிஞர்களுக்குப் போதித்தல் ஆகியவை அவற்றில் அடங்கும்.', '\n\n',
    'கிருஷ்ண பக்தியின் ஒவ்வொரு அம்சத்தைப் பற்றியும் ஸ்ரீல பிரபுபாதர் விரிவான வழிகாட்டுதல்களை நேரில் வழங்கினார்: திருமேனிகளை (தெய்வங்களை) எவ்வாறு வழிபடுவது, சாதனாவை எவ்வாறு மேற்கொள்வது, எவ்வாறு பிரச்சாரம் செய்வது, வேஷ்டி எவ்வாறு அணிவது, கிருஷ்ணருக்காக எவ்வாறு சமைப்பது, மந்திரங்களை எவ்வாறு உச்சரிப்பது என்பன உள்ளிட்ட அனைத்தையும் அவர் கற்றுக்கொடுத்தார். இவ்வாறு ஸ்ரீல பிரபுபாதர் இஸ்கானின் ஸ்தாபக ஆச்சாரியராகத் திகழ்கிறார். இஸ்கானில் உள்ள அனைத்து நெறிமுறைகளும் வழிகாட்டுதல்களும் அவரிடமிருந்தே வந்துள்ளன. எனவே ஸ்ரீல பிரபுபாதர் எப்போதும் இஸ்கானின் முதன்மையான சிக்ஷா-குருவாகவும் ஆச்சாரியராகவும் நிலைத்திருப்பார்.', '\n\n',
    'வேத சாஸ்திரங்களும் பாரம்பரியமும் கிருஷ்ண பக்தியைப் பின்பற்றப் பல்வேறு அணுகுமுறைகளை வழங்கினாலும், ஸ்ரீல பிரபுபாதரின் சீடர்கள் அவர் காட்டிய வழியிலேயே கிருஷ்ண பக்தியைப் பின்பற்றுகின்றனர். ஏனெனில், தமது குருவையும் முந்தைய ஆச்சாரியர்களையும் உண்மையுடன் பின்பற்றிய ஸ்ரீல பிரபுபாதர், நவீன யுகத்திற்கு மிகச் சிறந்த முறையில் கிருஷ்ண பக்தியை வழங்கியுள்ளார் என்பதை அவர்கள் நன்கறிவர்.', '\n\n',
    'ஸ்ரீல பிரபுபாதரின் வெற்றியே, அவரது முயற்சிகள் முழுமுதற் கடவுளான பகவான் கிருஷ்ணரால் அங்கீகரிக்கப்பட்டு, நியமிக்கப்பட்டு, ஆசீர்வதிக்கப்பட்டவை என்பதற்குச் சான்றாகும்.', '\n\n',
    'ஸ்ரீல பிரபுபாதர் பல உபதேசங்களை வழங்கியிருந்தாலும், தங்களைப் பிரபுபாதரின் உண்மையான மற்றும் தீவிரமான சீடர்கள் என்று கூறிக்கொள்ளும் தீட்சை பெற்ற பக்தர்கள் கண்டிப்பாகப் பின்பற்ற வேண்டிய சில நெறிமுறைகள் உள்ளன. உதாரணமாக, தீட்சை பெற்ற பக்தர்கள் அதிகாலை 4.00 மணிக்கு எழ வேண்டும், மங்கள ஆரத்தியில் கலந்து கொள்ள வேண்டும், தினமும் குறைந்தது பதினாறு சுற்றுகள் மஹா-மந்திரத்தை ஜபம் செய்ய வேண்டும், மேலும் நான்கு ஒழுக்க நெறிமுறைகளைத் தவறாமல் கடைப்பிடிக்க வேண்டும் என்று ஸ்ரீல பிரபுபாதர் வலியுறுத்தினார்.', '\n\n',
    'ஸ்ரீல பிரபுபாதர் தெளிவாக வரையறுத்துள்ள இத்தகைய நெறிமுறைகள் அனைத்தும் இஸ்கானில் பின்பற்றப்பட வேண்டிய தரநிலைகளாகும். ஸ்ரீல பிரபுபாதரின் சரியான நிலையில் உள்ள வெற்றிகரமான சீடர், அந்த நெறிமுறைகளை உண்மையுடன் ஏந்திச் செல்பவராக மட்டுமே இருப்பார். பிரபுபாதர் வழங்கிய நெறிமுறைகளையும் திட்டங்களையும் மாற்றவோ அல்லது புதிய விளக்கம் கொடுக்கவோ அவர் முயற்சிக்க மாட்டார்; ஏனெனில் ஸ்ரீல பிரபுபாதர் நமக்கு வழங்கியுள்ள அனைத்தும் முழு மனித சமுதாயத்தையும் மீண்டும் ஆன்மிகமயமாக்குவதற்கு — நிகழ்காலத்திற்கு மட்டுமல்ல, அடுத்த பத்தாயிரம் ஆண்டுகளுக்கும் — முழுமையானதாகவும் பரிபூரணமானதாகவும் உள்ளது என்பதை அவர் அறிவார்.'
  ),
  '/images/srila-prabhupada.jpg',
  TRUE
)
ON DUPLICATE KEY UPDATE
  subtitle_en = VALUES(subtitle_en),
  subtitle_ta = VALUES(subtitle_ta),
  heading_en = VALUES(heading_en),
  heading_ta = VALUES(heading_ta),
  biography_en = VALUES(biography_en),
  biography_ta = VALUES(biography_ta),
  portrait_url = VALUES(portrait_url);

-- 5. Official Temple Contact Details
INSERT INTO contact_details (
  id, temple_name_en, temple_name_ta, address_line1_en, address_line1_ta,
  city_en, city_ta, state_en, state_ta, postal_code, country_en, country_ta,
  phone_primary, phone_secondary, whatsapp_number, email
)
VALUES (
  1,
  'Hare Krishna Temple Tirunelveli',
  'ஹரே கிருஷ்ண திருக்கோவில், திருநெல்வேலி',
  'Thenirkulam New Colony',
  'தேனீர்குளம் நியூ காலனி',
  'Tirunelveli',
  'திருநெல்வேலி',
  'Tamil Nadu',
  'தமிழ்நாடு',
  '627358',
  'India',
  'இந்தியா',
  '9894012628',
  '9842125355',
  '9894012628',
  NULL
)
ON DUPLICATE KEY UPDATE
  temple_name_en = VALUES(temple_name_en),
  temple_name_ta = VALUES(temple_name_ta),
  address_line1_en = VALUES(address_line1_en),
  address_line1_ta = VALUES(address_line1_ta),
  city_en = VALUES(city_en),
  city_ta = VALUES(city_ta),
  state_en = VALUES(state_en),
  state_ta = VALUES(state_ta),
  postal_code = VALUES(postal_code),
  country_en = VALUES(country_en),
  country_ta = VALUES(country_ta),
  phone_primary = VALUES(phone_primary),
  phone_secondary = VALUES(phone_secondary),
  whatsapp_number = VALUES(whatsapp_number);

-- 6. Protected Built-In Temple Images in Media Registry
INSERT INTO media_assets (title, category, file_url, file_name, is_protected)
SELECT * FROM (
  SELECT 'Main Temple Altar Deity Photograph' AS title, 'deity' AS category, '/images/temple-deity-altar.jpg' AS file_url, 'temple-deity-altar.jpg' AS file_name, TRUE AS is_protected
  UNION ALL
  SELECT 'Śrīla Prabhupāda Temple Murti', 'prabhupada', '/images/prabhupada-temple-murti.jpg', 'prabhupada-temple-murti.jpg', TRUE
  UNION ALL
  SELECT 'His Divine Grace Śrīla Prabhupāda Portrait', 'prabhupada', '/images/srila-prabhupada.jpg', 'srila-prabhupada.jpg', TRUE
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM media_assets LIMIT 1);

-- 7. Editable Site Language Content Overrides
INSERT INTO site_translations (content_key, section, value_en, value_ta)
VALUES
  ('hero.greeting', 'hero', 'Hare Krishna!', 'ஹரே கிருஷ்ண!'),
  ('hero.heading', 'hero', 'Welcome to Hare Krishna Temple, Tirunelveli', 'ஹரே கிருஷ்ண திருக்கோவில், திருநெல்வேலிக்கு உங்களை அன்புடன் வரவேற்கிறோம்.'),
  ('hero.subtext', 'hero', 'Experience the joy of Krishna consciousness through Darshan, Kirtan, spiritual learning and devotional service.', 'தரிசனம், கீர்த்தனை, ஆன்மிகக் கல்வி மற்றும் பக்தித் தொண்டின் மூலம் கிருஷ்ண பக்தியின் ஆனந்தத்தை அனுபவியுங்கள்.'),
  ('sunday.welcome', 'sunday', 'Everyone is welcome to participate in our Sunday Love Feast. Join us for chanting, spiritual knowledge and prasadam.', 'எங்கள் ஞாயிற்றுக்கிழமை அன்பு விருந்தில் அனைவரும் பங்கேற்க அன்புடன் அழைக்கிறோம். நாம சங்கீர்த்தனம், ஆன்மிக அறிவு மற்றும் பிரசாதத்திற்காக எங்களுடன் இணையுங்கள்.'),
  ('darshan.note', 'darshan', 'Timings may change during special festivals or temple events. Please check announcements for updates.', 'சிறப்பு திருவிழாக்கள் அல்லது கோவில் நிகழ்ச்சிகளின்போது நேரங்கள் மாறலாம். புதுப்பிக்கப்பட்ட அறிவிப்புகளைப் பார்க்கவும்.')
ON DUPLICATE KEY UPDATE
  section = VALUES(section);
