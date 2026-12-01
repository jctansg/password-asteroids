// i18n.js — lightweight internationalization for Password Asteroids.
// Each language lives in its own HTML file (index.html = English, zh.html,
// hi.html, es.html, fr.html, id.html, pt.html, ru.html, ar.html, ja.html).
// The active dictionary is chosen from
// <html lang>; missing keys fall back to English so a partial translation
// never shows a raw key.
//
// Two mechanisms:
//   t('key', { vars })        — used by app.js for JS-generated strings
//                               (asteroid tier badges, type-buffer hints)
//   data-i18n / data-i18n-html / data-i18n-attr="attr:key;attr2:key2"
//                             — static markup translated by applyStaticI18n()
//
// The password word lists in app.js stay English in every language: they are
// the strings the player has to type, not UI copy.

/** Two-letter language code picked from <html lang>, defaulting to English. */
const LANG = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();

/**
 * All UI string dictionaries, keyed by language code.
 * Pure data — English (`en`) is the fallback for missing keys.
 */
const STR = {
  en: {
    'meta.title': 'Password Asteroids — type passwords to blast asteroids',
    'meta.desc': 'Password Asteroids is a neon arcade shooter: asteroids encrypted with dangerous passwords are hurtling toward Earth. Type each password exactly to crack and destroy it before it breaches — longer, more complex passwords score more.',

    'brand.name': 'Password Asteroids',
    'nav.share': 'Share',
    'nav.copied': 'Link copied to clipboard',

    'foot.gh': 'GitHub',
    'foot.share': 'Share',
    'foot.contact': 'Contact',
    'contact.title': 'Contact',
    'contact.name': 'Name',
    'contact.email': 'Email',
    'contact.message': 'Message',
    'contact.send': 'Send',
    'contact.sending': 'Sending…',
    'contact.success': 'Message sent — thank you!',
    'contact.error': 'Could not send — please try again later.',
    'contact.errName': 'Please enter your name.',
    'contact.errEmail': 'Please enter a valid email address.',
    'contact.errMessage': 'Message is too short — please write at least 10 characters.',
    'hud.score': 'Score',
    'hud.wave': 'Wave',
    'hud.lives': 'Lives',

    'buf.tapToStart': 'TAP ⌨ TO START',
    'buf.tapToType': 'TAP ⌨ TO TYPE',
    'buf.typeToTarget': 'TYPE TO TARGET',
    'kb.tapToType': 'TAP TO TYPE',

    'start.introHtml': 'Asteroids encrypted with dangerous passwords hurtle toward Earth.<br>Type them exactly to crack and destroy them before they breach!<br><strong style="color:#00ff88cc">Longer &amp; more complex passwords = more points.</strong>',
    'start.secureNote': 'Score 500+ to SECURE — below 500 = BREACH.',
    'start.launch': 'LAUNCH',
    'sound.label': 'SOUND',

    'tier.common': 'Common',
    'tier.simple': 'Simple',
    'tier.moderate': 'Moderate',
    'tier.strong': 'Strong',
    'tier.hard': 'Hard',
    'tier.fortKnox': 'Fort Knox',

    'over.win.badge': 'FIREWALL SECURED',
    'over.win.title': 'SYSTEM DEFENDED',
    'over.win.p1': 'Excellent work. The password asteroids have been neutralized.',
    'over.win.p2': 'Strong, long passwords (12–15+ chars) are your best defence.',
    'over.playAgain': 'PLAY AGAIN',

    'over.fail.badge': 'BREACH DETECTED',
    'over.fail.title': 'FIREWALL BREACHED',
    'over.fail.score': 'Score:',
    'over.fail.need': 'Need 500 to secure.',
    'over.fail.unsuccessful': 'UNSUCCESSFUL.',
    'over.fail.p1': 'Weak or short passwords let the asteroids through.',
    'over.fail.p2': '12–15+ character passwords are exponentially harder to crack.',
    'over.fail.tip': 'Use a password manager. Length beats complexity.',
    'over.tryAgain': 'TRY AGAIN',
  },

  zh: {
    'meta.title': 'Password Asteroids — 敲出密码，炸毁小行星',
    'meta.desc': 'Password Asteroids 是一款霓虹街机射击游戏：被危险密码加密的小行星正冲向地球。准确敲出每个密码即可在突破之前将其破解并摧毁——密码越长、越复杂，得分越高。',

    'brand.name': 'Password Asteroids',
    'nav.share': '分享',
    'nav.copied': '链接已复制到剪贴板',

    'foot.gh': 'GitHub',
    'foot.share': '分享',
    'foot.contact': '联系',
    'contact.title': '联系',
    'contact.name': '姓名',
    'contact.email': '邮箱',
    'contact.message': '留言',
    'contact.send': '发送',
    'contact.sending': '发送中…',
    'contact.success': '留言已发送——谢谢！',
    'contact.error': '发送失败——请稍后重试。',
    'contact.errName': '请输入你的名字。',
    'contact.errEmail': '请输入有效的邮箱地址。',
    'contact.errMessage': '留言太短——请至少写 10 个字符。',
    'hud.score': '得分',
    'hud.wave': '波次',
    'hud.lives': '生命',

    'buf.tapToStart': '点击 ⌨ 开始',
    'buf.tapToType': '点击 ⌨ 输入',
    'buf.typeToTarget': '开始输入以锁定目标',
    'kb.tapToType': '点击开始输入',

    'start.introHtml': '被危险密码加密的小行星正冲向地球。<br>准确敲出每个密码，在它们突破之前将其破解并摧毁！<br><strong style="color:#00ff88cc">密码越长、越复杂 = 分数越高。</strong>',
    'start.secureNote': '得分 500+ 即可守住——低于 500 = 被突破。',
    'start.launch': '发射',
    'sound.label': '音效',

    'tier.common': '普通',
    'tier.simple': '简单',
    'tier.moderate': '中等',
    'tier.strong': '强',
    'tier.hard': '困难',
    'tier.fortKnox': '绝密堡垒',

    'over.win.badge': '防火墙已加固',
    'over.win.title': '系统守住了',
    'over.win.p1': '干得漂亮。密码小行星已被全部消灭。',
    'over.win.p2': '强大而长的密码（12–15+ 个字符）是你最好的防线。',
    'over.playAgain': '再来一局',

    'over.fail.badge': '检测到入侵',
    'over.fail.title': '防火墙被突破',
    'over.fail.score': '得分：',
    'over.fail.need': '需要 500 分才能守住。',
    'over.fail.unsuccessful': '未能守住。',
    'over.fail.p1': '弱密码或短密码让小行星长驱直入。',
    'over.fail.p2': '12–15+ 位的密码在数学上难以破解得多。',
    'over.fail.tip': '使用密码管理器。长度胜过复杂度。',
    'over.tryAgain': '重试',
  },

  hi: {
    'meta.title': 'Password Asteroids — पासवर्ड टाइप करके क्षुद्रग्रह उड़ाओ',
    'meta.desc': 'Password Asteroids एक नियॉन आर्केड शूटर है: खतरनाक पासवर्ड से एन्क्रिप्ट क्षुद्रग्रह पृथ्वी की ओर बढ़ रहे हैं। हर पासवर्ड बिल्कुल सही टाइप करके उसे भेदें और नष्ट करें, इससे पहले कि वह रखवाली भेद दे — लंबे और जटिल पासवर्ड पर ज़्यादा अंक मिलते हैं।',

    'brand.name': 'Password Asteroids',
    'nav.share': 'साझा करें',
    'nav.copied': 'लिंक क्लिपबोर्ड पर कॉपी हुआ',

    'foot.gh': 'GitHub',
    'foot.share': 'साझा करें',
    'foot.contact': 'संपर्क',
    'contact.title': 'संपर्क',
    'contact.name': 'नाम',
    'contact.email': 'ईमेल',
    'contact.message': 'संदेश',
    'contact.send': 'भेजें',
    'contact.sending': 'भेजा जा रहा है…',
    'contact.success': 'संदेश भेजा गया — धन्यवाद!',
    'contact.error': 'भेजा नहीं जा सका — कृपया बाद में प्रयास करें।',
    'contact.errName': 'कृपया अपना नाम दर्ज करें।',
    'contact.errEmail': 'कृपया एक मान्य ईमेल पता दर्ज करें।',
    'contact.errMessage': 'संदेश बहुत छोटा है — कृपया कम से कम 10 अक्षर लिखें।',
    'hud.score': 'स्कोर',
    'hud.wave': 'वेव',
    'hud.lives': 'जानें',

    'buf.tapToStart': 'शुरू करने के लिए ⌨ टैप करें',
    'buf.tapToType': 'टाइप करने के लिए ⌨ टैप करें',
    'buf.typeToTarget': 'लक्ष्य बनाने के लिए टाइप करें',
    'kb.tapToType': 'टाइप करने के लिए टैप करें',

    'start.introHtml': 'खतरनाक पासवर्ड से एन्क्रिप्ट क्षुद्रग्रह पृथ्वी की ओर बढ़ रहे हैं।<br>उन्हें भेदकर नष्ट करने के लिए हर पासवर्ड बिल्कुल सही टाइप करें, इससे पहले कि वे रखवाली भेद दें!<br><strong style="color:#00ff88cc">लंबे और जटिल पासवर्ड = ज़्यादा अंक।</strong>',
    'start.secureNote': 'सुरक्षित करने के लिए 500+ स्कोर — 500 से कम = भेद।',
    'start.launch': 'लॉन्च',
    'sound.label': 'साउंड',

    'tier.common': 'सामान्य',
    'tier.simple': 'सरल',
    'tier.moderate': 'मध्यम',
    'tier.strong': 'मज़बूत',
    'tier.hard': 'कठिन',
    'tier.fortKnox': 'फ़ोर्ट नॉक्स',

    'over.win.badge': 'फ़ायरवॉल सुरक्षित',
    'over.win.title': 'सिस्टम की रक्षा हुई',
    'over.win.p1': 'शानदार काम। पासवर्ड क्षुद्रग्रहों को नष्ट कर दिया गया है।',
    'over.win.p2': 'मज़बूत, लंबे पासवर्ड (12–15+ अक्षर) आपकी सबसे अच्छी रक्षा हैं।',
    'over.playAgain': 'फिर खेलें',

    'over.fail.badge': 'भेद का पता चला',
    'over.fail.title': 'फ़ायरवॉल भेदा गया',
    'over.fail.score': 'स्कोर:',
    'over.fail.need': 'सुरक्षित करने के लिए 500 चाहिए।',
    'over.fail.unsuccessful': 'असफल।',
    'over.fail.p1': 'कमज़ोर या छोटे पासवर्ड ने क्षुद्रग्रहों को अंदर आने दिया।',
    'over.fail.p2': '12–15+ अक्षरों के पासवर्ड गणितीय रूप से कहीं कठिन होते हैं।',
    'over.fail.tip': 'पासवर्ड मैनेजर इस्तेमाल करें। जटिलता से ज़्यादा लंबाई मायने रखती है।',
    'over.tryAgain': 'फिर कोशिश करें',
  },

  es: {
    'meta.title': 'Password Asteroids — escribe contraseñas para destruir asteroides',
    'meta.desc': 'Password Asteroids es un shooter arcade neón: asteroides cifrados con contraseñas peligrosas se precipitan hacia la Tierra. Escribe cada contraseña exactamente para descifrarla y destruirla antes de que la atraviese — las contraseñas más largas y complejas suman más puntos.',

    'brand.name': 'Password Asteroids',
    'nav.share': 'Compartir',
    'nav.copied': 'Enlace copiado al portapapeles',

    'foot.gh': 'GitHub',
    'foot.share': 'Compartir',
    'foot.contact': 'Contacto',
    'contact.title': 'Contacto',
    'contact.name': 'Nombre',
    'contact.email': 'Correo',
    'contact.message': 'Mensaje',
    'contact.send': 'Enviar',
    'contact.sending': 'Enviando…',
    'contact.success': 'Mensaje enviado — ¡gracias!',
    'contact.error': 'No se pudo enviar — inténtalo más tarde.',
    'contact.errName': 'Introduce tu nombre.',
    'contact.errEmail': 'Introduce una dirección de email válida.',
    'contact.errMessage': 'El mensaje es demasiado corto — escribe al menos 10 caracteres.',
    'hud.score': 'Puntos',
    'hud.wave': 'Oleada',
    'hud.lives': 'Vidas',

    'buf.tapToStart': 'TOCA ⌨ PARA EMPEZAR',
    'buf.tapToType': 'TOCA ⌨ PARA ESCRIBIR',
    'buf.typeToTarget': 'ESCRIBE PARA APUNTAR',
    'kb.tapToType': 'TOCA PARA ESCRIBIR',

    'start.introHtml': 'Asteroides cifrados con contraseñas peligrosas se precipitan hacia la Tierra.<br>¡Escríbelas exactamente para descifrarlas y destruirlas antes de que la atraviesen!<br><strong style="color:#00ff88cc">Contraseñas más largas y complejas = más puntos.</strong>',
    'start.secureNote': 'Consigue 500+ para ASEGURAR — menos de 500 = BRECHA.',
    'start.launch': 'LANZAR',
    'sound.label': 'SONIDO',

    'tier.common': 'Común',
    'tier.simple': 'Simple',
    'tier.moderate': 'Moderada',
    'tier.strong': 'Fuerte',
    'tier.hard': 'Difícil',
    'tier.fortKnox': 'Fort Knox',

    'over.win.badge': 'FIREWALL ASEGURADO',
    'over.win.title': 'SISTEMA DEFENDIDO',
    'over.win.p1': 'Excelente trabajo. Los asteroides de contraseñas han sido neutralizados.',
    'over.win.p2': 'Las contraseñas fuertes y largas (12–15+ caracteres) son tu mejor defensa.',
    'over.playAgain': 'JUGAR OTRA VEZ',

    'over.fail.badge': 'BRECHA DETECTADA',
    'over.fail.title': 'FIREWALL ROTO',
    'over.fail.score': 'Puntos:',
    'over.fail.need': 'Necesitas 500 para asegurar.',
    'over.fail.unsuccessful': 'SIN ÉXITO.',
    'over.fail.p1': 'Las contraseñas débiles o cortas dejaron pasar a los asteroides.',
    'over.fail.p2': 'Las contraseñas de 12–15+ caracteres son exponencialmente más difíciles de descifrar.',
    'over.fail.tip': 'Usa un gestor de contraseñas. La longitud vence a la complejidad.',
    'over.tryAgain': 'REINTENTAR',
  },

  fr: {
    'meta.title': 'Password Asteroids — tapez des mots de passe pour détruire les astéroïdes',
    'meta.desc': 'Password Asteroids est un shooter arcade néon : des astéroïdes chiffrés avec de dangereux mots de passe foncent vers la Terre. Tapez chaque mot de passe exactement pour le déchiffrer et le détruire avant qu’il ne la perce — les mots de passe plus longs et complexes rapportent plus de points.',

    'brand.name': 'Password Asteroids',
    'nav.share': 'Partager',
    'nav.copied': 'Lien copié dans le presse-papiers',

    'foot.gh': 'GitHub',
    'foot.share': 'Partager',
    'foot.contact': 'Contact',
    'contact.title': 'Contact',
    'contact.name': 'Nom',
    'contact.email': 'E-mail',
    'contact.message': 'Message',
    'contact.send': 'Envoyer',
    'contact.sending': 'Envoi…',
    'contact.success': 'Message envoyé — merci !',
    'contact.error': 'Envoi impossible — réessayez plus tard.',
    'contact.errName': 'Veuillez saisir votre nom.',
    'contact.errEmail': 'Veuillez saisir une adresse e-mail valide.',
    'contact.errMessage': 'Message trop court — écrivez au moins 10 caractères.',
    'hud.score': 'Score',
    'hud.wave': 'Vague',
    'hud.lives': 'Vies',

    'buf.tapToStart': 'TOUCHEZ ⌨ POUR COMMENCER',
    'buf.tapToType': 'TOUCHEZ ⌨ POUR TAPER',
    'buf.typeToTarget': 'TAPEZ POUR CIBLER',
    'kb.tapToType': 'TOUCHEZ POUR TAPER',

    'start.introHtml': 'Des astéroïdes chiffrés avec de dangereux mots de passe foncent vers la Terre.<br>Tapez-les exactement pour les déchiffrer et les détruire avant qu’ils ne la percent !<br><strong style="color:#00ff88cc">Des mots de passe plus longs et complexes = plus de points.</strong>',
    'start.secureNote': '500+ points pour SÉCURISER — en dessous de 500 = FAILLE.',
    'start.launch': 'LANCER',
    'sound.label': 'SON',

    'tier.common': 'Commun',
    'tier.simple': 'Simple',
    'tier.moderate': 'Modéré',
    'tier.strong': 'Fort',
    'tier.hard': 'Difficile',
    'tier.fortKnox': 'Fort Knox',

    'over.win.badge': 'FIREWALL SÉCURISÉ',
    'over.win.title': 'SYSTÈME DÉFENDU',
    'over.win.p1': 'Excellent travail. Les astéroïdes à mots de passe ont été neutralisés.',
    'over.win.p2': 'Les mots de passe longs et forts (12–15+ caractères) sont votre meilleure défense.',
    'over.playAgain': 'REJOUER',

    'over.fail.badge': 'FAILLE DÉTECTÉE',
    'over.fail.title': 'FIREWALL PERCÉ',
    'over.fail.score': 'Score :',
    'over.fail.need': 'Il faut 500 pour sécuriser.',
    'over.fail.unsuccessful': 'ÉCHEC.',
    'over.fail.p1': 'Les mots de passe faibles ou courts ont laissé passer les astéroïdes.',
    'over.fail.p2': 'Les mots de passe de 12–15+ caractères sont exponentiellement plus durs à casser.',
    'over.fail.tip': 'Utilisez un gestionnaire de mots de passe. La longueur bat la complexité.',
    'over.tryAgain': 'RÉESSAYER',
  },

  id: {
    'meta.title': 'Password Asteroids — ketik kata sandi untuk menghancurkan asteroid',
    'meta.desc': 'Password Asteroids adalah penembak arcade neon: asteroid yang dienkripsi dengan kata sandi berbahaya melaju ke Bumi. Ketik setiap kata sandi dengan tepat untuk memecahkannya dan menghancurkannya sebelum menembus — kata sandi yang lebih panjang dan kompleks memberi skor lebih tinggi.',

    'brand.name': 'Password Asteroids',
    'nav.share': 'Bagikan',
    'nav.copied': 'Tautan disalin ke papan klip',

    'foot.gh': 'GitHub',
    'foot.share': 'Bagikan',
    'foot.contact': 'Kontak',
    'contact.title': 'Kontak',
    'contact.name': 'Nama',
    'contact.email': 'Email',
    'contact.message': 'Pesan',
    'contact.send': 'Kirim',
    'contact.sending': 'Mengirim…',
    'contact.success': 'Pesan terkirim — terima kasih!',
    'contact.error': 'Gagal mengirim — coba lagi nanti.',
    'contact.errName': 'Masukkan nama Anda.',
    'contact.errEmail': 'Masukkan alamat email yang valid.',
    'contact.errMessage': 'Pesan terlalu pendek — tulis minimal 10 karakter.',
    'hud.score': 'Skor',
    'hud.wave': 'Gelombang',
    'hud.lives': 'Nyawa',

    'buf.tapToStart': 'KETUK ⌨ UNTUK MULAI',
    'buf.tapToType': 'KETUK ⌨ UNTUK MENGETIK',
    'buf.typeToTarget': 'KETIK UNTUK MENARGET',
    'kb.tapToType': 'KETUK UNTUK MENGETIK',

    'start.introHtml': 'Asteroid yang dienkripsi dengan kata sandi berbahaya melaju ke Bumi.<br>Ketik persis untuk memecahkannya dan menghancurkannya sebelum menembus!<br><strong style="color:#00ff88cc">Kata sandi yang lebih panjang &amp; kompleks = lebih banyak poin.</strong>',
    'start.secureNote': 'Skor 500+ untuk AMAN — di bawah 500 = TEMBUS.',
    'start.launch': 'LUNCURKAN',
    'sound.label': 'SUARA',

    'tier.common': 'Umum',
    'tier.simple': 'Sederhana',
    'tier.moderate': 'Sedang',
    'tier.strong': 'Kuat',
    'tier.hard': 'Sulit',
    'tier.fortKnox': 'Fort Knox',

    'over.win.badge': 'FIREWALL AMAN',
    'over.win.title': 'SISTEM BERTAHAN',
    'over.win.p1': 'Kerja bagus. Asteroid kata sandi telah dilumpuhkan.',
    'over.win.p2': 'Kata sandi kuat dan panjang (12–15+ karakter) adalah pertahanan terbaikmu.',
    'over.playAgain': 'MAIN LAGI',

    'over.fail.badge': 'TEMBUS TERDETEKSI',
    'over.fail.title': 'FIREWALL TEMBUS',
    'over.fail.score': 'Skor:',
    'over.fail.need': 'Butuh 500 untuk aman.',
    'over.fail.unsuccessful': 'GAGAL.',
    'over.fail.p1': 'Kata sandi lemah atau pendek membiarkan asteroid masuk.',
    'over.fail.p2': 'Kata sandi 12–15+ karakter jauh lebih sulit dipecahkan secara eksponensial.',
    'over.fail.tip': 'Pakai pengelola kata sandi. Panjang mengalahkan kompleksitas.',
    'over.tryAgain': 'COBA LAGI',
  },

  pt: {
    'meta.title': 'Password Asteroids — digite senhas para destruir asteroides',
    'meta.desc': 'Password Asteroids é um shooter arcade neon: asteroides cifrados com senhas perigosas avançam em direção à Terra. Digite cada senha exatamente para decifrá-la e destruí-la antes que ela a atravesse — senhas mais longas e complexas valem mais pontos.',

    'brand.name': 'Password Asteroids',
    'nav.share': 'Compartilhar',
    'nav.copied': 'Link copiado para a área de transferência',

    'foot.gh': 'GitHub',
    'foot.share': 'Compartilhar',
    'foot.contact': 'Contato',
    'contact.title': 'Contato',
    'contact.name': 'Nome',
    'contact.email': 'E-mail',
    'contact.message': 'Mensagem',
    'contact.send': 'Enviar',
    'contact.sending': 'Enviando…',
    'contact.success': 'Mensagem enviada — obrigado!',
    'contact.error': 'Não foi possível enviar — tente novamente mais tarde.',
    'contact.errName': 'Introduza o seu nome.',
    'contact.errEmail': 'Introduza um endereço de email válido.',
    'contact.errMessage': 'A mensagem é muito curta — escreva pelo menos 10 caracteres.',
    'hud.score': 'Pontos',
    'hud.wave': 'Onda',
    'hud.lives': 'Vidas',

    'buf.tapToStart': 'TOQUE ⌨ PARA COMEÇAR',
    'buf.tapToType': 'TOQUE ⌨ PARA DIGITAR',
    'buf.typeToTarget': 'DIGITE PARA MIRAR',
    'kb.tapToType': 'TOQUE PARA DIGITAR',

    'start.introHtml': 'Asteroides cifrados com senhas perigosas avançam em direção à Terra.<br>Digite-as exatamente para decifrá-las e destruí-las antes que atravessem!<br><strong style="color:#00ff88cc">Senhas mais longas e complexas = mais pontos.</strong>',
    'start.secureNote': 'Faça 500+ para PROTEGER — abaixo de 500 = VIOLAÇÃO.',
    'start.launch': 'LANÇAR',
    'sound.label': 'SOM',

    'tier.common': 'Comum',
    'tier.simple': 'Simples',
    'tier.moderate': 'Moderada',
    'tier.strong': 'Forte',
    'tier.hard': 'Difícil',
    'tier.fortKnox': 'Fort Knox',

    'over.win.badge': 'FIREWALL PROTEGIDO',
    'over.win.title': 'SISTEMA DEFENDIDO',
    'over.win.p1': 'Excelente trabalho. Os asteroides de senhas foram neutralizados.',
    'over.win.p2': 'Senhas fortes e longas (12–15+ caracteres) são a sua melhor defesa.',
    'over.playAgain': 'JOGAR DE NOVO',

    'over.fail.badge': 'VIOLAÇÃO DETECTADA',
    'over.fail.title': 'FIREWALL VIOLADO',
    'over.fail.score': 'Pontos:',
    'over.fail.need': 'Precisa de 500 para proteger.',
    'over.fail.unsuccessful': 'SEM SUCESSO.',
    'over.fail.p1': 'Senhas fracas ou curtas deixaram os asteroides passarem.',
    'over.fail.p2': 'Senhas de 12–15+ caracteres são exponencialmente mais difíceis de quebrar.',
    'over.fail.tip': 'Use um gerenciador de senhas. Comprimento vence complexidade.',
    'over.tryAgain': 'TENTAR DE NOVO',
  },

  ru: {
    'meta.title': 'Password Asteroids — печатайте пароли, чтобы уничтожать астероиды',
    'meta.desc': 'Password Asteroids — неоновый аркадный шутер: астероиды, зашифрованные опасными паролями, несутся к Земле. Точно вводите каждый пароль, чтобы расшифровать и уничтожить его до прорыва — более длинные и сложные пароли дают больше очков.',

    'brand.name': 'Password Asteroids',
    'nav.share': 'Поделиться',
    'nav.copied': 'Ссылка скопирована в буфер обмена',

    'foot.gh': 'GitHub',
    'foot.share': 'Поделиться',
    'foot.contact': 'Контакты',
    'contact.title': 'Контакты',
    'contact.name': 'Имя',
    'contact.email': 'Эл. почта',
    'contact.message': 'Сообщение',
    'contact.send': 'Отправить',
    'contact.sending': 'Отправка…',
    'contact.success': 'Сообщение отправлено — спасибо!',
    'contact.error': 'Не удалось отправить — попробуйте позже.',
    'contact.errName': 'Введите ваше имя.',
    'contact.errEmail': 'Введите действительный адрес электронной почты.',
    'contact.errMessage': 'Сообщение слишком короткое — напишите не менее 10 символов.',
    'hud.score': 'Очки',
    'hud.wave': 'Волна',
    'hud.lives': 'Жизни',

    'buf.tapToStart': 'НАЖМИТЕ ⌨, ЧТОБЫ НАЧАТЬ',
    'buf.tapToType': 'НАЖМИТЕ ⌨, ЧТОБЫ ВВЕСТИ',
    'buf.typeToTarget': 'ВВЕДИТЕ, ЧТОБЫ ЦЕЛИТЬСЯ',
    'kb.tapToType': 'НАЖМИТЕ, ЧТОБЫ ВВЕСТИ',

    'start.introHtml': 'Астероиды, зашифрованные опасными паролями, несутся к Земле.<br>Вводите их точно, чтобы расшифровать и уничтожить до прорыва!<br><strong style="color:#00ff88cc">Более длинные и сложные пароли = больше очков.</strong>',
    'start.secureNote': 'Наберите 500+, чтобы УДЕРЖАТЬ — ниже 500 = ПРОРЫВ.',
    'start.launch': 'СТАРТ',
    'sound.label': 'ЗВУК',

    'tier.common': 'Обычный',
    'tier.simple': 'Простой',
    'tier.moderate': 'Средний',
    'tier.strong': 'Сильный',
    'tier.hard': 'Сложный',
    'tier.fortKnox': 'Форт-Нокс',

    'over.win.badge': 'ФАЙРВОЛЛ ЗАЩИЩЁН',
    'over.win.title': 'СИСТЕМА УДЕРЖАНА',
    'over.win.p1': 'Отличная работа. Астероиды с паролями нейтрализованы.',
    'over.win.p2': 'Длинные и стойкие пароли (12–15+ символов) — ваша лучшая защита.',
    'over.playAgain': 'ИГРАТЬ СНОВА',

    'over.fail.badge': 'ОБНАРУЖЕН ПРОРЫВ',
    'over.fail.title': 'ФАЙРВОЛЛ ПРОБИТ',
    'over.fail.score': 'Очки:',
    'over.fail.need': 'Нужно 500, чтобы удержать.',
    'over.fail.unsuccessful': 'НЕУДАЧА.',
    'over.fail.p1': 'Слабые или короткие пароли пропустили астероиды.',
    'over.fail.p2': 'Пароли из 12–15+ символов взломать экспоненциально сложнее.',
    'over.fail.tip': 'Используйте менеджер паролей. Длина важнее сложности.',
    'over.tryAgain': 'ЕЩЁ РАЗ',
  },

  ar: {
    'meta.title': 'Password Asteroids — اكتب كلمات المرور لتفجير الكويكبات',
    'meta.desc': 'Password Asteroids لعبة إطلاق نيونية: كويكبات مشفّرة بكلمات مرور خطيرة تتجه نحو الأرض. اكتب كل كلمة مرور بدقة لكسر تشفيرها وتدميرها قبل أن تخترق — كلمات المرور الأطول والأكثر تعقيداً تمنح نقاطاً أكثر.',

    'brand.name': 'Password Asteroids',
    'nav.share': 'مشاركة',
    'nav.copied': 'تم نسخ الرابط إلى الحافظة',

    'foot.gh': 'GitHub',
    'foot.share': 'مشاركة',
    'foot.contact': 'اتصل بنا',
    'contact.title': 'اتصل بنا',
    'contact.name': 'الاسم',
    'contact.email': 'البريد الإلكتروني',
    'contact.message': 'الرسالة',
    'contact.send': 'إرسال',
    'contact.sending': 'جارٍ الإرسال…',
    'contact.success': 'أُرسلت الرسالة — شكرًا لك!',
    'contact.error': 'تعذّر الإرسال — حاول لاحقًا.',
    'contact.errName': 'يرجى إدخال اسمك.',
    'contact.errEmail': 'يرجى إدخال عنوان بريد إلكتروني صالح.',
    'contact.errMessage': 'الرسالة قصيرة جدًا — يرجى كتابة 10 أحرف على الأقل.',
    'hud.score': 'النقاط',
    'hud.wave': 'الموجة',
    'hud.lives': 'الأرواح',

    'buf.tapToStart': 'اضغط ⌨ للبدء',
    'buf.tapToType': 'اضغط ⌨ للكتابة',
    'buf.typeToTarget': 'اكتب للاستهداف',
    'kb.tapToType': 'اضغط للكتابة',

    'start.introHtml': 'كويكبات مشفّرة بكلمات مرور خطيرة تتجه نحو الأرض.<br>اكتبها بدقة لكسر تشفيرها وتدميرها قبل أن تخترق!<br><strong style="color:#00ff88cc">كلمات المرور الأطول والأكثر تعقيداً = نقاط أكثر.</strong>',
    'start.secureNote': 'سجّل 500+ للتأمين — أقل من 500 = اختراق.',
    'start.launch': 'إطلاق',
    'sound.label': 'الصوت',

    'tier.common': 'شائعة',
    'tier.simple': 'بسيطة',
    'tier.moderate': 'متوسطة',
    'tier.strong': 'قوية',
    'tier.hard': 'صعبة',
    'tier.fortKnox': 'فورت نوكس',

    'over.win.badge': 'الجدار الناري مؤمّن',
    'over.win.title': 'النظام محمي',
    'over.win.p1': 'عمل ممتاز. تم تحييد كويكبات كلمات المرور.',
    'over.win.p2': 'كلمات المرور القوية والطويلة (12–15+ حرفاً) هي أفضل دفاع لك.',
    'over.playAgain': 'العب مجدداً',

    'over.fail.badge': 'تم رصد اختراق',
    'over.fail.title': 'تم اختراق الجدار الناري',
    'over.fail.score': 'النقاط:',
    'over.fail.need': 'تحتاج 500 للتأمين.',
    'over.fail.unsuccessful': 'فشل.',
    'over.fail.p1': 'كلمات المرور الضعيفة أو القصيرة سمحت للكويكبات بالمرور.',
    'over.fail.p2': 'كلمات المرور ذات 12–15+ حرفاً أصعب بكثير في الكسر.',
    'over.fail.tip': 'استخدم مدير كلمات مرور. الطول يتفوق على التعقيد.',
    'over.tryAgain': 'حاول مجدداً',
  },

  ja: {
    'meta.title': 'Password Asteroids — パスワードを打って小惑星を撃破',
    'meta.desc': 'Password Asteroids はネオンのアーケードシューティング。危険なパスワードで暗号化された小惑星が地球に向かって突進してくる。各パスワードを正確に入力して、侵入される前に解読・破壊しよう——長く複雑なパスワードほど高得点。',

    'brand.name': 'Password Asteroids',
    'nav.share': '共有',
    'nav.copied': 'リンクをクリップボードにコピーしました',

    'foot.gh': 'GitHub',
    'foot.share': '共有',
    'foot.contact': 'お問い合わせ',
    'contact.title': 'お問い合わせ',
    'contact.name': '名前',
    'contact.email': 'メール',
    'contact.message': 'メッセージ',
    'contact.send': '送信',
    'contact.sending': '送信中…',
    'contact.success': 'メッセージを送信しました — ありがとうございます！',
    'contact.error': '送信できませんでした — 後でもう一度お試しください。',
    'contact.errName': 'お名前を入力してください。',
    'contact.errEmail': '有効なメールアドレスを入力してください。',
    'contact.errMessage': 'メッセージが短すぎます — 10文字以上入力してください。',
    'hud.score': 'スコア',
    'hud.wave': 'ウェーブ',
    'hud.lives': '残機',

    'buf.tapToStart': '⌨ をタップして開始',
    'buf.tapToType': '⌨ をタップして入力',
    'buf.typeToTarget': '入力してターゲット',
    'kb.tapToType': 'タップして入力',

    'start.introHtml': '危険なパスワードで暗号化された小惑星が地球に向かって突進してきます。<br>侵入される前に、正確に入力して解読・破壊しよう！<br><strong style="color:#00ff88cc">長く複雑なパスワードほど高得点。</strong>',
    'start.secureNote': '500点以上で防衛成功——500未満は突破。',
    'start.launch': '発射',
    'sound.label': 'サウンド',

    'tier.common': '一般',
    'tier.simple': '簡単',
    'tier.moderate': '普通',
    'tier.strong': '強力',
    'tier.hard': '困難',
    'tier.fortKnox': 'フォートノックス',

    'over.win.badge': 'ファイアウォール防衛成功',
    'over.win.title': 'システム防衛',
    'over.win.p1': '見事です。パスワード小惑星をすべて無力化しました。',
    'over.win.p2': '強力で長いパスワード（12〜15文字以上）が最強の防御です。',
    'over.playAgain': 'もう一度プレイ',

    'over.fail.badge': '突破検出',
    'over.fail.title': 'ファイアウォール突破',
    'over.fail.score': 'スコア：',
    'over.fail.need': '防衛には500点が必要。',
    'over.fail.unsuccessful': '失敗。',
    'over.fail.p1': '弱い・短いパスワードで小惑星が侵入しました。',
    'over.fail.p2': '12〜15文字以上のパスワードは指数関数的に解読が困難です。',
    'over.fail.tip': 'パスワードマネージャーを使おう。複雑さより長さが重要。',
    'over.tryAgain': 'もう一度',
  },

  ko: {
    'meta.title': 'Password Asteroids — 비밀번호를 입력해 소행성을 격파',
    'meta.desc': 'Password Asteroids는 네온 아케이드 슈터입니다. 위험한 비밀번호로 암호화된 소행성이 지구를 향해 돌진합니다. 각 비밀번호를 정확히 입력해 뚫리기 전에 해독하고 파괴하세요 — 길고 복잡한 비밀번호일수록 점수가 높습니다.',

    'brand.name': 'Password Asteroids',
    'nav.share': '공유',
    'nav.copied': '링크가 클립보드에 복사되었습니다',

    'foot.gh': 'GitHub',
    'foot.share': '공유',
    'foot.contact': '문의',
    'contact.title': '문의',
    'contact.name': '이름',
    'contact.email': '이메일',
    'contact.message': '메시지',
    'contact.send': '보내기',
    'contact.sending': '보내는 중…',
    'contact.success': '메시지가 전송되었습니다 — 감사합니다!',
    'contact.error': '보낼 수 없습니다 — 나중에 다시 시도하세요.',
    'contact.errName': '이름을 입력해 주세요.',
    'contact.errEmail': '유효한 이메일 주소를 입력해 주세요.',
    'contact.errMessage': '메시지가 너무 짧습니다 — 최소 10자를 입력해 주세요.',
    'hud.score': '점수',
    'hud.wave': '웨이브',
    'hud.lives': '목숨',

    'buf.tapToStart': '⌨를 탭하여 시작',
    'buf.tapToType': '⌨를 탭하여 입력',
    'buf.typeToTarget': '입력하여 조준',
    'kb.tapToType': '탭하여 입력',

    'start.introHtml': '위험한 비밀번호로 암호화된 소행성이 지구를 향해 돌진합니다.<br>뚫리기 전에 각 비밀번호를 정확히 입력해 해독하고 파괴하세요!<br><strong style="color:#00ff88cc">길고 복잡한 비밀번호 = 더 많은 점수.</strong>',
    'start.secureNote': '500점 이상으로 방어 성공 — 500 미만 = 돌파.',
    'start.launch': '시작',
    'sound.label': '사운드',

    'tier.common': '일반',
    'tier.simple': '간단',
    'tier.moderate': '보통',
    'tier.strong': '강함',
    'tier.hard': '어려움',
    'tier.fortKnox': '포트 녹스',

    'over.win.badge': '방화벽 방어 성공',
    'over.win.title': '시스템 방어 성공',
    'over.win.p1': '훌륭합니다. 비밀번호 소행성을 모두 무력화했습니다.',
    'over.win.p2': '강력하고 긴 비밀번호(12–15자 이상)가 최고의 방어입니다.',
    'over.playAgain': '다시 플레이',

    'over.fail.badge': '돌파 감지',
    'over.fail.title': '방화벽 돌파됨',
    'over.fail.score': '점수:',
    'over.fail.need': '방어하려면 500점이 필요합니다.',
    'over.fail.unsuccessful': '실패.',
    'over.fail.p1': '약하거나 짧은 비밀번호 때문에 소행성이 침입했습니다.',
    'over.fail.p2': '12–15자 이상의 비밀번호는 지수적으로 해독하기 어렵습니다.',
    'over.fail.tip': '비밀번호 관리자를 사용하세요. 복잡성보다 길이가 중요합니다.',
    'over.tryAgain': '다시 시도',
  },

  vn: {
    'meta.title': 'Password Asteroids — gõ mật khẩu để phá hủy tiểu hành tinh',
    'meta.desc': 'Password Asteroids là một game bắn súng arcade neon: những tiểu hành tinh được mã hóa bằng mật khẩu nguy hiểm đang lao về phía Trái Đất. Gõ chính xác từng mật khẩu để phá mã và tiêu diệt chúng trước khi chúng xuyên thủng — mật khẩu càng dài và phức tạp càng được nhiều điểm.',

    'brand.name': 'Password Asteroids',
    'nav.share': 'Chia sẻ',
    'nav.copied': 'Đã sao chép liên kết vào clipboard',

    'foot.gh': 'GitHub',
    'foot.share': 'Chia sẻ',
    'foot.contact': 'Liên hệ',
    'contact.title': 'Liên hệ',
    'contact.name': 'Tên',
    'contact.email': 'Email',
    'contact.message': 'Tin nhắn',
    'contact.send': 'Gửi',
    'contact.sending': 'Đang gửi…',
    'contact.success': 'Đã gửi tin nhắn — cảm ơn bạn!',
    'contact.error': 'Không thể gửi — vui lòng thử lại sau.',
    'contact.errName': 'Vui lòng nhập tên của bạn.',
    'contact.errEmail': 'Vui lòng nhập địa chỉ email hợp lệ.',
    'contact.errMessage': 'Tin nhắn quá ngắn — vui lòng viết ít nhất 10 ký tự.',
    'hud.score': 'Điểm',
    'hud.wave': 'Sóng',
    'hud.lives': 'Mạng',

    'buf.tapToStart': 'CHẠM ⌨ ĐỂ BẮT ĐẦU',
    'buf.tapToType': 'CHẠM ⌨ ĐỂ GÕ',
    'buf.typeToTarget': 'GÕ ĐỂ NGẮM',
    'kb.tapToType': 'CHẠM ĐỂ GÕ',

    'start.introHtml': 'Những tiểu hành tinh được mã hóa bằng mật khẩu nguy hiểm đang lao về phía Trái Đất.<br>Gõ chính xác chúng để phá mã và tiêu diệt trước khi chúng xuyên thủng!<br><strong style="color:#00ff88cc">Mật khẩu càng dài &amp; phức tạp = càng nhiều điểm.</strong>',
    'start.secureNote': 'Đạt 500+ điểm để PHÒNG THỦ — dưới 500 = BỊ XUYÊN.',
    'start.launch': 'PHÓNG',
    'sound.label': 'ÂM THANH',

    'tier.common': 'Phổ biến',
    'tier.simple': 'Đơn giản',
    'tier.moderate': 'Trung bình',
    'tier.strong': 'Mạnh',
    'tier.hard': 'Khó',
    'tier.fortKnox': 'Fort Knox',

    'over.win.badge': 'FIREWALL ĐÃ BẢO VỆ',
    'over.win.title': 'HỆ THỐNG ĐÃ ĐƯỢC BẢO VỆ',
    'over.win.p1': 'Làm rất tốt. Các tiểu hành tinh mật khẩu đã bị vô hiệu hóa.',
    'over.win.p2': 'Mật khẩu mạnh, dài (12–15+ ký tự) là phòng thủ tốt nhất của bạn.',
    'over.playAgain': 'CHƠI LẠI',

    'over.fail.badge': 'PHÁT HIỆN XUYÊN THỦNG',
    'over.fail.title': 'FIREWALL BỊ XUYÊN',
    'over.fail.score': 'Điểm:',
    'over.fail.need': 'Cần 500 điểm để phòng thủ.',
    'over.fail.unsuccessful': 'THẤT BẠI.',
    'over.fail.p1': 'Mật khẩu yếu hoặc ngắn đã để tiểu hành tinh lọt vào.',
    'over.fail.p2': 'Mật khẩu 12–15+ ký tự khó bị bẻ khóa theo cấp số nhân.',
    'over.fail.tip': 'Hãy dùng trình quản lý mật khẩu. Độ dài quan trọng hơn độ phức tạp.',
    'over.tryAgain': 'THỬ LẠI',
  },
};

const dict = STR[LANG] || STR.en;

/**
 * Translate a key, substituting {name}-style placeholders from `vars`.
 * Falls back to English when the active language lacks the key, then to
 * the key itself so a missing string never renders blank.
 * @param {string} key - dictionary key (e.g. 'hud.score')
 * @param {Object.<string, *>} [vars] - values for {placeholder} substitution
 * @returns {string} the translated, interpolated string
 */
export function t(key, vars) {
  let s = dict[key] !== undefined ? dict[key] : STR.en[key];
  if (s === undefined) s = key;
  if (vars) {
    for (const k in vars) s = s.split('{' + k + '}').join(String(vars[k]));
  }
  return s;
}

/**
 * Walk the DOM once and translate every element carrying a data-i18n*
 * attribute: data-i18n (textContent), data-i18n-html (innerHTML) and
 * data-i18n-attr="attr:key;attr2:key2" (element attributes).
 * Safe to call at module evaluation — module scripts run after parse.
 */
export function applyStaticI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    el.innerHTML = t(el.getAttribute('data-i18n-html'));
  });
  document.querySelectorAll('[data-i18n-attr]').forEach(el => {
    el.getAttribute('data-i18n-attr').split(';').forEach(pair => {
      const idx = pair.indexOf(':');
      if (idx > 0) el.setAttribute(pair.slice(0, idx).trim(), t(pair.slice(idx + 1).trim()));
    });
  });
}
