export type CmsPageKey = 'about' | 'privacy-policy' | 'terms' | 'editorial-policy' | 'disclaimer';

export interface CmsPageLocaleContent {
  title: string;
  subtitle: string;
  content: string;
}

export interface CmsPageEntry {
  key: CmsPageKey;
  enabled: boolean;
  hi: CmsPageLocaleContent;
  en: CmsPageLocaleContent;
}

export const DEFAULT_CMS_PAGES: CmsPageEntry[] = [
  {
    key: 'about',
    enabled: true,
    hi: {
      title: 'अमर वरदान मैगज़ीन के बारे में',
      subtitle: 'निष्पक्ष पत्रकारिता, राष्ट्रीय दृष्टिकोण और गहन संपादकीय विश्लेषण',
      content:
        'अमर वरदान मैगज़ीन एक स्वतंत्र डिजिटल समाचार और पत्रिका पोर्टल है जो सटीक, समयबद्ध और संतुलित पत्रकारिता के लिए प्रतिबद्ध है। राष्ट्रीय नीति और राज्य शासन से लेकर व्यापार, तकनीक, शिक्षा, संस्कृति और खेल तक, हमारा न्यूज़ रूम स्पष्ट रिपोर्टिंग और विचारशील संपादकीय विश्लेषण प्रस्तुत करता है।\n\nलखनऊ, उत्तर प्रदेश में मुख्यालय के साथ, अमर वरदान मैगज़ीन भारत और दुनिया भर के पाठकों को प्रमाणित समाचार, विशेष फीचर और मल्टीमीडिया स्टोरीज़ प्रदान करता है।',
    },
    en: {
      title: 'About Amar Vardan Magazine',
      subtitle: 'Independent Journalism, National Perspectives & Editorial Depth',
      content:
        'Amar Vardan Magazine is an independent digital news and magazine portal committed to accurate, timely, and balanced journalism. From national policy and state governance to business, technology, education, culture, and sports, our newsroom focuses on clear reporting and thoughtful editorial analysis.\n\nHeadquartered in Lucknow, Uttar Pradesh, Amar Vardan Magazine serves readers across India and the diaspora with verified dispatches, long-form features, and multimedia storytelling.',
    },
  },
  {
    key: 'editorial-policy',
    enabled: true,
    hi: {
      title: 'संपादकीय नीति',
      subtitle: 'तथ्यात्मक सत्यता, निष्पक्षता और पारदर्शी पत्रकारिता के हमारे मानक',
      content:
        'अमर वरदान मैगज़ीन में प्रत्येक समाचार रिपोर्ट प्रकाशन से पूर्व तथ्य-जांच (Fact-Check) और संपादकीय समीक्षा से गुजरती है। हम किसी भी राजनीतिक, व्यावसायिक या बाहरी दबाव से स्वतंत्र रहकर जनहित की पत्रकारिता करते हैं।\n\nयदि किसी प्रकाशित समाचार में कोई तथ्यात्मक त्रुटि पाई जाती है, तो हम उसे पारदर्शिता के साथ तुरंत संशोधित करते हैं।',
    },
    en: {
      title: 'Editorial Policy',
      subtitle: 'Our standards for factual accuracy, fairness, and transparent journalism',
      content:
        'Every report published on Amar Vardan Magazine undergoes editorial review and fact-checking prior to publication. We maintain strict editorial independence free from political or commercial influence.\n\nIf a factual error is identified in any published story, we issue prompt and transparent corrections.',
    },
  },
  {
    key: 'privacy-policy',
    enabled: true,
    hi: {
      title: 'गोपनीयता नीति',
      subtitle: 'हम आपकी व्यक्तिगत जानकारी की सुरक्षा और उपयोग कैसे करते हैं',
      content:
        'अमर वरदान मैगज़ीन आपकी गोपनीयता का सम्मान करती है। न्यूज़लेटर सदस्यता, संपर्क फ़ॉर्म या टिप्पणी के माध्यम से साझा की गई आपकी जानकारी का उपयोग केवल आवश्यक संवाद और पोर्टल सेवाओं को बेहतर बनाने के लिए किया जाता है।\n\nहम आपकी व्यक्तिगत जानकारी को किसी तीसरे पक्ष को बेचते या किराए पर नहीं देते।',
    },
    en: {
      title: 'Privacy Policy',
      subtitle: 'How Amar Vardan Magazine protects and uses your personal information',
      content:
        'Amar Vardan Magazine respects your privacy. Information submitted via newsletter subscriptions, contact forms, or moderated comments is used strictly to deliver requested services and improve our portal.\n\nWe never sell or rent your personal information to third parties.',
    },
  },
  {
    key: 'terms',
    enabled: true,
    hi: {
      title: 'नियम एवं शर्तें',
      subtitle: 'अमर वरदान मैगज़ीन पोर्टल के उपयोग संबंधी नियम',
      content:
        'अमर वरदान मैगज़ीन वेबसाइट का उपयोग करके आप हमारी इन शर्तों से सहमत होते हैं। इस पोर्टल पर प्रकाशित सभी लेख, फ़ोटो, वीडियो और संपादकीय सामग्री कॉपीराइट द्वारा सुरक्षित हैं।\n\nबिना पूर्व लिखित अनुमति के किसी भी सामग्री का व्यावसायिक पुनप्रकाशन वर्जित है।',
    },
    en: {
      title: 'Terms & Conditions',
      subtitle: 'Terms governing the use of Amar Vardan Magazine portal',
      content:
        'By accessing Amar Vardan Magazine, you agree to abide by these terms. All articles, photographs, videos, and editorial graphics published on this portal are protected by applicable copyright laws.\n\nCommercial reproduction without prior written consent is prohibited.',
    },
  },
  {
    key: 'disclaimer',
    enabled: true,
    hi: {
      title: 'अस्वीकरण (Disclaimer)',
      subtitle: 'समाचार सामग्री, विचार लेखों और बाहरी लिंक से संबंधित सूचना',
      content:
        'अमर वरदान मैगज़ीन पर प्रकाशित जानकारी सामान्य सूचनात्मक और पत्रकारिता उद्देश्य के लिए है। विचार और संपादकीय अनुभाग में व्यक्त विचार संबंधित लेखकों के व्यक्तिगत विचार हैं।\n\nबाहरी वेबसाइटों के लिंक केवल पाठकों की सुविधा के लिए दिए जाते हैं और उनकी सामग्री के लिए पोर्टल उत्तरदायी नहीं है।',
    },
    en: {
      title: 'Disclaimer',
      subtitle: 'Important notices regarding news content, opinion columns, and external links',
      content:
        'Information published on Amar Vardan Magazine is intended for general journalistic and informational purposes. Views expressed in opinion columns belong solely to their respective authors.\n\nExternal links are provided for reader convenience and Amar Vardan Magazine is not responsible for third-party content.',
    },
  },
];

export function resolveCmsPage(
  savedPages: CmsPageEntry[] | undefined,
  key: CmsPageKey
): CmsPageEntry {
  const fallback = DEFAULT_CMS_PAGES.find((p) => p.key === key) || DEFAULT_CMS_PAGES[0];
  const found = savedPages?.find((p) => p.key === key);
  if (!found) return fallback;
  return {
    key,
    enabled: found.enabled ?? true,
    hi: {
      title: found.hi?.title || fallback.hi.title,
      subtitle: found.hi?.subtitle ?? fallback.hi.subtitle,
      content: found.hi?.content || fallback.hi.content,
    },
    en: {
      title: found.en?.title || fallback.en.title,
      subtitle: found.en?.subtitle ?? fallback.en.subtitle,
      content: found.en?.content || fallback.en.content,
    },
  };
}
