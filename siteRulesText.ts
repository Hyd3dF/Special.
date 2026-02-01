import type { Locale } from './i18n';

export type RuleSection = {
  id: string;
  title: string;
  description: string; // Short summary for card preview
  icon: string; // Icon key for mapping
  lastUpdated: string; // Date string for version tracking
  paragraphs: string[];
  bullets?: string[];
};

export type SiteRulesContent = {
  intro: string;
  sections: RuleSection[];
  outro: string;
  version: string;
  lastUpdated: string;
};

const rulesByLocale: Record<Locale, SiteRulesContent> = {
  en: {
    intro:
      'Transparency is our core value. This comprehensive guide details how your data is handled within our architecture and the standards of behavior expected within the Oroya ecosystem.',
    version: 'v2.0',
    lastUpdated: '2026-01-08',
    sections: [
      {
        id: 'db-arch',
        title: 'Database Architecture & Data Persistence',
        description: 'How and where your data is stored securely.',
        icon: 'database',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'We operate with a high degree of transparency regarding your data storage. All user data, including profiles, authentication credentials, and social connections, are stored within a secure NocoDB instance.',
          'When you post a message or comment, it is written directly to our database tables. These records are linked to your unique User ID. Your data is committed immediately upon submission.',
          'This clear structure ensures your digital footprint is accurate, persistent, and associated with your account until you choose to remove it.'
        ],
        bullets: ['Persistent storage in secure database tables', 'Direct user ID linkage for all content', 'Immediate data commitment']
      },
      {
        id: 'data-ops',
        title: 'Data Processing & Operational Necessity',
        description: 'What we do with your data and why.',
        icon: 'server',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'Our data processing activities are limited to what is operationally necessary. We process your inputs to render the interface, authenticate your session, and distribute your content.',
          'We do not run background algorithms to analyze your psychological profile or aggregate your data for behavioral prediction models. Your data exists to be seen by others, not to be mined by us.'
        ],
        bullets: ['No behavioral prediction modeling', 'Processing limited to service delivery', 'No hidden background analytics']
      },
      {
        id: 'security',
        title: 'Infrastructure Security & Protection',
        description: 'How we protect your digital assets.',
        icon: 'shield',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'Your digital assets are housed in a protected environment with industry-standard encryption and access control. Access to raw data is restricted to authorized personnel required for system maintenance.',
          'We implement rigorous administrative barriers to prevent unauthorized access. Our architecture is designed to compartmentalize data risks effectively.'
        ]
      },
      {
        id: 'cookies',
        title: 'Cookies & Tracking Technologies',
        description: 'How we use cookies and similar technologies.',
        icon: 'cookie',
        lastUpdated: '2026-01-08',
        paragraphs: [
          'We use essential cookies to maintain your authentication session and remember your preferences. These cookies are necessary for the platform to function properly.',
          'We do not use third-party advertising cookies or cross-site tracking technologies. Any analytics we collect are anonymized and used solely to improve service quality.'
        ],
        bullets: ['Essential session cookies only', 'No third-party advertising trackers', 'Anonymized analytics for service improvement']
      },
      {
        id: 'third-party',
        title: 'Third-Party Integrations',
        description: 'External services we connect to and why.',
        icon: 'link',
        lastUpdated: '2026-01-08',
        paragraphs: [
          'We integrate with select third-party services to enhance functionality, such as authentication providers and content delivery networks. These integrations are chosen carefully for reliability and privacy practices.',
          'Data shared with third parties is limited to what is necessary for the specific service. We do not sell or share your personal information for marketing purposes.'
        ],
        bullets: ['Carefully vetted service providers', 'Minimal data sharing principle', 'No marketing data sales']
      },
      {
        id: 'com-indep',
        title: 'Commercial Independence & Non-Disclosure',
        description: 'Your data is not a product.',
        icon: 'lock',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'Oroya is a commercially independent platform. We do not sell, lease, or trade your personal data to data brokers, advertising networks, or large corporate entities.',
          'Your data is not a product. We maintain no hidden partnerships that would allow third parties to access your content for external model training or commercial profiling.'
        ]
      },
      {
        id: 'content-rights',
        title: 'Content Ownership & Licensing',
        description: 'Your rights over content you create.',
        icon: 'copyright',
        lastUpdated: '2026-01-08',
        paragraphs: [
          'You retain ownership of all content you create and share on Oroya. By posting, you grant us a limited license to display, distribute, and store your content as necessary to operate the service.',
          'This license is non-exclusive, meaning you are free to share your content elsewhere. If you delete your content, we will remove it from our active systems within a reasonable timeframe.'
        ],
        bullets: ['You own your content', 'Limited platform license for display', 'Deletion honored within reasonable timeframe']
      },
      {
        id: 'legal-req',
        title: 'Legal Compliance & Governmental Requests',
        description: 'How we handle legal obligations.',
        icon: 'scale',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'We safeguard user privacy rigorously. We do not voluntarily provide user data to governmental agencies or law enforcement as a standard procedure.',
          'Data is only disclosed if compelled by a binding court order or enforceable legal mandate. In such cases, we disclose the minimum required by law and, where permitted, notify the affected user.'
        ]
      },
      {
        id: 'user-resp',
        title: 'User Accountability & Credential Security',
        description: 'Your responsibilities as a user.',
        icon: 'hash',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'Security is a shared responsibility. You are the sole custodian of your authentication credentials. The platform cannot protect you from unauthorized access resulting from shared passwords or compromised devices.',
          'You agree to maintain accurate information and accept liability for all activities under your account.'
        ],
        bullets: ['Maintain credential hygiene', 'Accept liability for account activity', 'Do not share access tokens']
      },
      {
        id: 'account-termination',
        title: 'Account Termination & Appeals',
        description: 'Suspension process and your rights.',
        icon: 'ban',
        lastUpdated: '2026-01-08',
        paragraphs: [
          'Accounts that violate our community guidelines may be suspended or terminated. We strive to provide notice before taking action, except in cases of severe violations requiring immediate response.',
          'If you believe your account was suspended in error, you may submit an appeal through our support channels. We will review appeals fairly and respond within a reasonable timeframe.'
        ],
        bullets: ['Notice provided when possible', 'Right to appeal suspensions', 'Fair review process']
      },
      {
        id: 'community',
        title: 'Community Guidelines & Enforcement',
        description: 'Standards for a healthy ecosystem.',
        icon: 'filetext',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'Oroya is designed as a calm, constructive social space. To preserve this environment, we maintain clear policies against illegal content, targeted harassment, and automated spamming.',
          'We may remove content that violates these standards to protect the community. This is not censorship; it is necessary maintenance for a healthy ecosystem.'
        ],
        bullets: ['Zero tolerance for illegal content', 'Prompt removal of harassment', 'Protection of community integrity']
      },
      {
        id: 'terms-updates',
        title: 'Updates to Terms',
        description: 'How we notify you of policy changes.',
        icon: 'bell',
        lastUpdated: '2026-01-08',
        paragraphs: [
          'We may update these terms periodically to reflect changes in our practices or legal requirements. When we make significant changes, we will notify you through the platform or via email.',
          'Continued use of the service after changes constitutes acceptance. We encourage you to review this page periodically to stay informed.'
        ],
        bullets: ['Notification of significant changes', 'Version history maintained', 'Regular review recommended']
      }
    ],
    outro:
      'By creating an account, you acknowledge these protocols and consent to the data practices described above.'
  },
  tr: {
    intro:
      'Şeffaflık temel değerimizdir. Bu kapsamlı kılavuz, verilerinizin mimarimiz içinde nasıl işlendiğini ve Oroya ekosisteminde beklenen davranış standartlarını detaylandırır.',
    version: 'v2.0',
    lastUpdated: '2026-01-08',
    sections: [
      {
        id: 'db-arch',
        title: 'Veritabanı Mimarisi ve Veri Saklama',
        description: 'Verilerinizin güvenli bir şekilde nasıl ve nerede saklandığı.',
        icon: 'database',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'Veri depolama konusunda yüksek şeffaflıkla çalışıyoruz. Profiller, kimlik doğrulama bilgileri ve sosyal bağlantılar dahil tüm kullanıcı verileri, güvenli bir NocoDB örneğinde saklanır.',
          'Bir mesaj veya yorum paylaştığınızda, doğrudan veritabanı tablolarımıza yazılır. Bu kayıtlar benzersiz Kullanıcı Kimliğinize bağlanır. Verileriniz gönderim anında işlenir.',
          'Bu net yapı, dijital ayak izinizin doğru, kalıcı ve siz kaldırmayı seçene kadar hesabınızla ilişkili olmasını sağlar.'
        ],
        bullets: ['Güvenli veritabanı tablolarında kalıcı depolama', 'Tüm içerikler için kullanıcı kimliği bağlantısı', 'Anında veri işleme']
      },
      {
        id: 'data-ops',
        title: 'Veri İşleme ve Operasyonel Gereklilik',
        description: 'Verilerinizle ne yaptığımız ve neden.',
        icon: 'server',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'Veri işleme faaliyetlerimiz operasyonel olarak gerekli olanla sınırlıdır. Arayüzü oluşturmak, oturumunuzu doğrulamak ve içeriğinizi dağıtmak için girdilerinizi işleriz.',
          'Psikolojik profilinizi analiz etmek için arka plan algoritmaları çalıştırmaz veya davranışsal tahmin modelleri için verilerinizi toplamayız. Verileriniz başkaları tarafından görülmek için vardır, bizim tarafımızdan kullanılmak için değil.'
        ],
        bullets: ['Davranışsal tahmin modellemesi yok', 'Hizmet sunumuyla sınırlı işlem', 'Gizli arka plan analizleri yok']
      },
      {
        id: 'security',
        title: 'Altyapı Güvenliği ve Koruma',
        description: 'Dijital varlıklarınızı nasıl koruyoruz.',
        icon: 'shield',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'Dijital varlıklarınız, endüstri standardı şifreleme ve erişim kontrolü ile korunan bir ortamda barındırılır. Ham verilere erişim, sistem bakımı için gerekli yetkili personelle sınırlıdır.',
          'Yetkisiz erişimi önlemek için titiz idari engeller uyguluyoruz. Mimarimiz veri risklerini etkili bir şekilde bölümlere ayırmak için tasarlanmıştır.'
        ]
      },
      {
        id: 'cookies',
        title: 'Çerezler ve İzleme Teknolojileri',
        description: 'Çerezleri ve benzer teknolojileri nasıl kullanıyoruz.',
        icon: 'cookie',
        lastUpdated: '2026-01-08',
        paragraphs: [
          'Kimlik doğrulama oturumunuzu sürdürmek ve tercihlerinizi hatırlamak için temel çerezler kullanıyoruz. Bu çerezler platformun düzgün çalışması için gereklidir.',
          'Üçüncü taraf reklam çerezleri veya siteler arası izleme teknolojileri kullanmıyoruz. Topladığımız analizler anonimleştirilmiş olup yalnızca hizmet kalitesini iyileştirmek için kullanılır.'
        ],
        bullets: ['Yalnızca temel oturum çerezleri', 'Üçüncü taraf reklam izleyicileri yok', 'Hizmet iyileştirme için anonimleştirilmiş analiz']
      },
      {
        id: 'third-party',
        title: 'Üçüncü Taraf Entegrasyonları',
        description: 'Bağlandığımız harici hizmetler ve nedenleri.',
        icon: 'link',
        lastUpdated: '2026-01-08',
        paragraphs: [
          'İşlevselliği artırmak için kimlik doğrulama sağlayıcıları ve içerik dağıtım ağları gibi seçilmiş üçüncü taraf hizmetleriyle entegre oluyoruz. Bu entegrasyonlar güvenilirlik ve gizlilik uygulamaları için dikkatle seçilir.',
          'Üçüncü taraflarla paylaşılan veriler, belirli hizmet için gerekli olanla sınırlıdır. Kişisel bilgilerinizi pazarlama amaçlı satmaz veya paylaşmayız.'
        ],
        bullets: ['Dikkatle incelenmiş hizmet sağlayıcıları', 'Minimum veri paylaşımı prensibi', 'Pazarlama veri satışı yok']
      },
      {
        id: 'com-indep',
        title: 'Ticari Bağımsızlık ve İfşa Etmeme',
        description: 'Verileriniz bir ürün değildir.',
        icon: 'lock',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'Oroya ticari olarak bağımsız bir platformdur. Kişisel verilerinizi veri komisyoncularına, reklam ağlarına veya büyük şirketlere satmaz, kiralamaz veya takas etmeyiz.',
          'Verileriniz bir ürün değildir. Üçüncü tarafların harici model eğitimi veya ticari profilleme için içeriğinize erişmesine izin verecek gizli ortaklıklarımız yoktur.'
        ]
      },
      {
        id: 'content-rights',
        title: 'İçerik Sahipliği ve Lisanslama',
        description: 'Oluşturduğunuz içerik üzerindeki haklarınız.',
        icon: 'copyright',
        lastUpdated: '2026-01-08',
        paragraphs: [
          'Oroya\'da oluşturduğunuz ve paylaştığınız tüm içeriğin sahipliği sizde kalır. Paylaşım yaparak, hizmeti işletmek için içeriğinizi görüntüleme, dağıtma ve depolama konusunda bize sınırlı bir lisans verirsiniz.',
          'Bu lisans münhasır değildir, yani içeriğinizi başka yerlerde paylaşmakta özgürsünüz. İçeriğinizi silerseniz, makul bir süre içinde aktif sistemlerimizden kaldıracağız.'
        ],
        bullets: ['İçeriğinize sahipsiniz', 'Görüntüleme için sınırlı platform lisansı', 'Silme işlemi makul sürede gerçekleştirilir']
      },
      {
        id: 'legal-req',
        title: 'Yasal Uyumluluk ve Hükümet Talepleri',
        description: 'Yasal yükümlülükleri nasıl ele alıyoruz.',
        icon: 'scale',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'Kullanıcı gizliliğini titizlikle koruyoruz. Standart bir prosedür olarak kullanıcı verilerini gönüllü olarak devlet kurumlarına veya kolluk kuvvetlerine vermiyoruz.',
          'Veriler yalnızca bağlayıcı bir mahkeme emri veya uygulanabilir yasal talimatla zorlanırsak ifşa edilir. Bu tür durumlarda yasaların gerektirdiği minimum veriyi açıklarız ve izin verildiğinde etkilenen kullanıcıya bildirimde bulunuruz.'
        ]
      },
      {
        id: 'user-resp',
        title: 'Kullanıcı Sorumluluğu ve Kimlik Güvenliği',
        description: 'Bir kullanıcı olarak sorumluluklarınız.',
        icon: 'hash',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'Güvenlik paylaşılan bir sorumluluktur. Kimlik doğrulama bilgilerinizin tek koruyucusu sizsiniz. Platform, paylaşılan şifrelerden veya ele geçirilmiş cihazlardan kaynaklanan yetkisiz erişimden sizi koruyamaz.',
          'Doğru bilgi sağlamayı ve hesabınız altındaki tüm faaliyetler için sorumluluğu kabul etmeyi onaylarsınız.'
        ],
        bullets: ['Kimlik bilgisi hijyeni sağlayın', 'Hesap etkinliği sorumluluğunu kabul edin', 'Erişim anahtarlarını paylaşmayın']
      },
      {
        id: 'account-termination',
        title: 'Hesap Sonlandırma ve İtirazlar',
        description: 'Askıya alma süreci ve haklarınız.',
        icon: 'ban',
        lastUpdated: '2026-01-08',
        paragraphs: [
          'Topluluk kurallarımızı ihlal eden hesaplar askıya alınabilir veya sonlandırılabilir. Acil müdahale gerektiren ciddi ihlaller dışında, işlem yapmadan önce bildirim sağlamaya çalışırız.',
          'Hesabınızın yanlışlıkla askıya alındığını düşünüyorsanız, destek kanallarımız aracılığıyla itiraz edebilirsiniz. İtirazları adil bir şekilde inceleyecek ve makul bir süre içinde yanıt vereceğiz.'
        ],
        bullets: ['Mümkün olduğunda bildirim sağlanır', 'Askıya alma itiraz hakkı', 'Adil inceleme süreci']
      },
      {
        id: 'community',
        title: 'Topluluk Kuralları ve Uygulama',
        description: 'Sağlıklı bir ekosistem için standartlar.',
        icon: 'filetext',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'Oroya, sakin ve yapıcı bir sosyal alan olarak tasarlanmıştır. Bu ortamı korumak için, yasa dışı içerik, hedefli taciz ve otomatik spam gönderime karşı net politikalar uyguluyoruz.',
          'Topluluğu korumak için bu standartları ihlal eden içerikleri kaldırabiliriz. Bu sansür değildir; sağlıklı bir ekosistem için gerekli bakımdır.'
        ],
        bullets: ['Yasa dışı içeriğe sıfır tolerans', 'Tacizin hızlı kaldırılması', 'Topluluk bütünlüğünün korunması']
      },
      {
        id: 'terms-updates',
        title: 'Koşulların Güncellenmesi',
        description: 'Politika değişikliklerini size nasıl bildiriyoruz.',
        icon: 'bell',
        lastUpdated: '2026-01-08',
        paragraphs: [
          'Uygulamalarımızdaki veya yasal gerekliliklerdeki değişiklikleri yansıtmak için bu koşulları periyodik olarak güncelleyebiliriz. Önemli değişiklikler yaptığımızda, sizi platform aracılığıyla veya e-posta ile bilgilendireceğiz.',
          'Değişikliklerden sonra hizmeti kullanmaya devam etmek kabul anlamına gelir. Bilgilendirilmek için bu sayfayı periyodik olarak incelemenizi öneririz.'
        ],
        bullets: ['Önemli değişikliklerin bildirimi', 'Sürüm geçmişi tutulur', 'Düzenli inceleme önerilir']
      }
    ],
    outro:
      'Hesap oluşturarak, bu protokolleri kabul eder ve yukarıda açıklanan veri uygulamalarına rıza gösterirsiniz.'
  },
  ar: {
    intro:
      'الشفافية هي قيمتنا الأساسية. يوضح هذا الدليل الشامل كيفية التعامل مع بياناتك داخل بنيتنا التحتية ومعايير السلوك المتوقعة داخل نظام Oroya البيئي.',
    version: 'v2.0',
    lastUpdated: '2026-01-08',
    sections: [
      {
        id: 'db-arch',
        title: 'بنية قاعدة البيانات واستمرارية البيانات',
        description: 'كيف وأين يتم تخزين بياناتك بشكل آمن.',
        icon: 'database',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'نحن نعمل بشفافية عالية فيما يتعلق بتخزين بياناتك. يتم تخزين جميع بيانات المستخدم، بما في ذلك الملفات الشخصية وبيانات المصادقة والاتصالات الاجتماعية، في مثيل NocoDB آمن.',
          'عندما تنشر رسالة أو تعليقًا، تتم كتابتها مباشرةً في جداول قاعدة البيانات. ترتبط هذه السجلات بمعرف المستخدم الفريد الخاص بك. يتم الالتزام ببياناتك فور إرسالها.',
          'يضمن هذا الهيكل الواضح أن بصمتك الرقمية دقيقة ومستمرة ومرتبطة بحسابك حتى تختار إزالتها.'
        ],
        bullets: ['تخزين دائم في جداول قاعدة بيانات آمنة', 'ربط معرف المستخدم لجميع المحتوى', 'الالتزام الفوري بالبيانات']
      },
      {
        id: 'data-ops',
        title: 'معالجة البيانات والضرورة التشغيلية',
        description: 'ماذا نفعل ببياناتك ولماذا.',
        icon: 'server',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'تقتصر أنشطة معالجة البيانات لدينا على ما هو ضروري تشغيليًا. نقوم بمعالجة مدخلاتك لتقديم الواجهة والمصادقة على جلستك وتوزيع المحتوى الخاص بك.',
          'نحن لا نُشغّل خوارزميات خلفية لتحليل ملفك النفسي أو تجميع بياناتك لنماذج التنبؤ السلوكي. بياناتك موجودة ليراها الآخرون، وليس لنستخرجها.'
        ],
        bullets: ['لا توجد نمذجة للتنبؤ السلوكي', 'المعالجة تقتصر على تقديم الخدمة', 'لا توجد تحليلات خلفية مخفية']
      },
      {
        id: 'security',
        title: 'أمن البنية التحتية والحماية',
        description: 'كيف نحمي أصولك الرقمية.',
        icon: 'shield',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'توجد أصولك الرقمية في بيئة محمية بتشفير قياسي وتحكم في الوصول. يقتصر الوصول إلى البيانات الخام على الموظفين المصرح لهم لصيانة النظام.',
          'نحن نطبق حواجز إدارية صارمة لمنع الوصول غير المصرح به. بنيتنا مصممة لتقسيم مخاطر البيانات بشكل فعال.'
        ]
      },
      {
        id: 'cookies',
        title: 'ملفات تعريف الارتباط وتقنيات التتبع',
        description: 'كيف نستخدم ملفات تعريف الارتباط والتقنيات المماثلة.',
        icon: 'cookie',
        lastUpdated: '2026-01-08',
        paragraphs: [
          'نستخدم ملفات تعريف الارتباط الأساسية للحفاظ على جلسة المصادقة الخاصة بك وتذكر تفضيلاتك. هذه الملفات ضرورية لعمل المنصة بشكل صحيح.',
          'نحن لا نستخدم ملفات تعريف ارتباط إعلانية تابعة لجهات خارجية أو تقنيات تتبع عبر المواقع. أي تحليلات نجمعها تكون مجهولة الهوية وتُستخدم فقط لتحسين جودة الخدمة.'
        ],
        bullets: ['ملفات تعريف ارتباط الجلسة الأساسية فقط', 'لا توجد متتبعات إعلانية تابعة لجهات خارجية', 'تحليلات مجهولة لتحسين الخدمة']
      },
      {
        id: 'third-party',
        title: 'تكاملات الجهات الخارجية',
        description: 'الخدمات الخارجية التي نتصل بها ولماذا.',
        icon: 'link',
        lastUpdated: '2026-01-08',
        paragraphs: [
          'نتكامل مع خدمات جهات خارجية مختارة لتعزيز الوظائف، مثل موفري المصادقة وشبكات توصيل المحتوى. يتم اختيار هذه التكاملات بعناية من حيث الموثوقية وممارسات الخصوصية.',
          'البيانات المشتركة مع الجهات الخارجية تقتصر على ما هو ضروري للخدمة المحددة. نحن لا نبيع أو نشارك معلوماتك الشخصية لأغراض التسويق.'
        ],
        bullets: ['مقدمو خدمات مُدققون بعناية', 'مبدأ الحد الأدنى من مشاركة البيانات', 'لا بيع لبيانات التسويق']
      },
      {
        id: 'com-indep',
        title: 'الاستقلالية التجارية وسياسة عدم الإفشاء',
        description: 'بياناتك ليست منتجًا.',
        icon: 'lock',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'Oroya هي منصة مستقلة تجاريًا. نحن لا نبيع أو نؤجر أو نتاجر ببياناتك الشخصية لوسطاء البيانات أو شبكات الإعلانات أو الكيانات التجارية الكبرى.',
          'بياناتك ليست منتجًا. ليس لدينا شراكات خفية تسمح لأطراف ثالثة بالوصول إلى المحتوى الخاص بك لتدريب النماذج الخارجية أو التنميط التجاري.'
        ]
      },
      {
        id: 'content-rights',
        title: 'ملكية المحتوى والترخيص',
        description: 'حقوقك على المحتوى الذي تنشئه.',
        icon: 'copyright',
        lastUpdated: '2026-01-08',
        paragraphs: [
          'تحتفظ بملكية جميع المحتوى الذي تنشئه وتشاركه على Oroya. بالنشر، تمنحنا ترخيصًا محدودًا لعرض المحتوى الخاص بك وتوزيعه وتخزينه حسب الضرورة لتشغيل الخدمة.',
          'هذا الترخيص غير حصري، مما يعني أنك حر في مشاركة المحتوى الخاص بك في مكان آخر. إذا حذفت المحتوى الخاص بك، فسنزيله من أنظمتنا النشطة في إطار زمني معقول.'
        ],
        bullets: ['أنت تملك المحتوى الخاص بك', 'ترخيص منصة محدود للعرض', 'الحذف يُحترم في إطار زمني معقول']
      },
      {
        id: 'legal-req',
        title: 'الامتثال القانوني والطلبات الحكومية',
        description: 'كيف نتعامل مع الالتزامات القانونية.',
        icon: 'scale',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'نحن نحمي خصوصية المستخدم بصرامة. نحن لا نقدم بيانات المستخدم طواعية للوكالات الحكومية أو هيئات إنفاذ القانون كإجراء قياسي.',
          'يتم الكشف عن البيانات فقط إذا أُجبرنا بموجب أمر محكمة ملزم أو تفويض قانوني قابل للتنفيذ. في مثل هذه الحالات، نكشف عن الحد الأدنى المطلوب قانونًا، ونُخطر المستخدم المتأثر عندما يُسمح بذلك.'
        ]
      },
      {
        id: 'user-resp',
        title: 'مسؤولية المستخدم وأمن بيانات الاعتماد',
        description: 'مسؤولياتك كمستخدم.',
        icon: 'hash',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'الأمن مسؤولية مشتركة. أنت الوصي الوحيد على بيانات اعتماد المصادقة الخاصة بك. لا يمكن للمنصة حمايتك من الوصول غير المصرح به الناتج عن كلمات المرور المشتركة أو الأجهزة المخترقة.',
          'أنت توافق على الحفاظ على معلومات دقيقة وقبول المسؤولية عن جميع الأنشطة تحت حسابك.'
        ],
        bullets: ['حافظ على نظافة بيانات الاعتماد', 'تقبل المسؤولية عن نشاط الحساب', 'لا تشارك رموز الوصول']
      },
      {
        id: 'account-termination',
        title: 'إنهاء الحساب والاستئناف',
        description: 'عملية التعليق وحقوقك.',
        icon: 'ban',
        lastUpdated: '2026-01-08',
        paragraphs: [
          'قد يتم تعليق أو إنهاء الحسابات التي تنتهك إرشادات مجتمعنا. نسعى لتقديم إشعار قبل اتخاذ إجراء، باستثناء حالات الانتهاكات الجسيمة التي تتطلب استجابة فورية.',
          'إذا كنت تعتقد أن حسابك قد تم تعليقه عن طريق الخطأ، يمكنك تقديم استئناف من خلال قنوات الدعم الخاصة بنا. سنراجع الاستئنافات بإنصاف ونرد في إطار زمني معقول.'
        ],
        bullets: ['تقديم إشعار عند الإمكان', 'حق الاستئناف على التعليق', 'عملية مراجعة عادلة']
      },
      {
        id: 'community',
        title: 'إرشادات المجتمع والتنفيذ',
        description: 'معايير لنظام بيئي صحي.',
        icon: 'filetext',
        lastUpdated: '2026-01-01',
        paragraphs: [
          'تم تصميم Oroya كمساحة اجتماعية هادئة وبناءة. للحفاظ على هذه البيئة، نحافظ على سياسات واضحة ضد المحتوى غير القانوني والمضايقات المستهدفة والبريد العشوائي الآلي.',
          'قد نزيل المحتوى الذي ينتهك هذه المعايير لحماية المجتمع. هذه ليست رقابة؛ إنها صيانة ضرورية لنظام بيئي صحي.'
        ],
        bullets: ['عدم التسامح مع المحتوى غير القانوني', 'الإزالة الفورية للمضايقات', 'حماية سلامة المجتمع']
      },
      {
        id: 'terms-updates',
        title: 'تحديثات الشروط',
        description: 'كيف نُخطرك بتغييرات السياسة.',
        icon: 'bell',
        lastUpdated: '2026-01-08',
        paragraphs: [
          'قد نقوم بتحديث هذه الشروط بشكل دوري لتعكس التغييرات في ممارساتنا أو المتطلبات القانونية. عندما نجري تغييرات جوهرية، سنُخطرك من خلال المنصة أو عبر البريد الإلكتروني.',
          'يعني استمرار استخدام الخدمة بعد التغييرات القبول. نشجعك على مراجعة هذه الصفحة بشكل دوري لتبقى على اطلاع.'
        ],
        bullets: ['إشعار بالتغييرات الجوهرية', 'الحفاظ على سجل الإصدارات', 'يُوصى بالمراجعة المنتظمة']
      }
    ],
    outro:
      'بإنشاء حساب، فإنك تُقر بهذه البروتوكولات وتوافق على ممارسات البيانات الموضحة أعلاه.'
  }
};

export const getSiteRules = (locale: Locale): SiteRulesContent =>
  rulesByLocale[locale] || rulesByLocale.en;
