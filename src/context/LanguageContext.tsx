import React, { createContext, useContext, useMemo, useState, ReactNode } from 'react';

export type LanguageCode = 'en' | 'te';

type TranslationRecord = Record<string, Record<LanguageCode, string>>;

type LanguageContextType = {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
  availableLanguages: { code: LanguageCode; label: string }[];
};

const translations: TranslationRecord = {
  'app.name': { en: 'Atria Farmer', te: 'ఆత్రియా రైతు' },
  'app.tagline': { en: 'Voice First Farming Assistant', te: 'వాయిస్ ఆధారిత వ్యవసాయ సహాయకుడు' },
  'login.podLeader': { en: 'Pod Leader', te: 'పాడ్ లీడర్' },
  'login.podLeaderSubtitle': {
    en: 'Manage farmers & tasks',
    te: 'రైతులు మరియు పనులను నిర్వహించండి',
  },
  'login.farmer': { en: 'Farmer', te: 'రైతు' },
  'login.farmerSubtitle': { en: 'Access farming guidance', te: 'వ్యవసాయ మార్గదర్శకత పొందండి' },
  'login.farmerHeader': { en: '🚜👨‍🌾 Farmer Login', te: '🚜👨‍🌾 రైతు లాగిన్' },
  'login.leaderHeader': { en: '👩‍💼 Pod Leader Login', te: '👩‍💼 పాడ్ లీడర్ లాగిన్' },
  'login.username': { en: 'Username', te: 'వినియోగదారు పేరు' },
  'login.password': { en: 'Enter your password', te: 'మీ పాస్‌వర్డ్‌ను నమోదు చేయండి' },
  'login.usernameFarmer': { en: 'Farmer username', te: 'రైతు వినియోగదారు పేరు' },
  'login.passwordFarmer': { en: 'Farmer password', te: 'రైతు పాస్‌వర్డ్' },
  'login.usernameLeader': { en: 'Pod Leader username', te: 'పాడ్ లీడర్ వినియోగదారు పేరు' },
  'login.passwordLeader': { en: 'Pod Leader password', te: 'పాడ్ లీడర్ పాస్‌వర్డ్' },
  'login.forgot': { en: 'Forgot Password?', te: 'పాస్‌వర్డ్ మర్చిపోయారా?' },
  'login.button': { en: 'Login', te: 'లాగిన్' },
  'login.invalidFarmer': {
    en: 'Invalid Farmer credentials. Try rama / farmer123',
    te: 'తప్పు రైతు వివరాలు. rama / farmer123 ప్రయత్నించండి',
  },
  'login.invalidLeader': {
    en: 'Invalid Pod Leader credentials. Try devi / leader123',
    te: 'తప్పు పాడ్ లీడర్ వివరాలు. devi / leader123 ప్రయత్నించండి',
  },
  'login.alertTitle': { en: 'Login', te: 'లాగిన్' },
  'login.loggedFarmer': { en: 'Logged in as Farmer', te: 'రైతుగా లాగిన్ అయ్యారు' },
  'login.loggedLeader': { en: 'Logged in as Pod Leader', te: 'పాడ్ లీడర్‌గా లాగిన్ అయ్యారు' },
  'login.quickHeader': { en: 'Quick Login (Demo)', te: 'త్వరిత లాగిన్ (డెమో)' },
  'login.demoFarmer': { en: 'Farmer Demo', te: 'రైతు డెమో' },
  'login.demoLeader': { en: 'Pod Leader Demo', te: 'పాడ్ లీడర్ డెమో' },
  'login.demoCredentials': { en: 'Demo Credentials:', te: 'డెమో వివరాలు:' },
  'login.demoFarmerValue': { en: 'rama / farmer123', te: 'rama / farmer123' },
  'login.demoLeaderValue': { en: 'devi / leader123', te: 'devi / leader123' },
  'login.roleFarmerLabel': { en: 'Farmer:', te: 'రైతు:' },
  'login.roleLeaderLabel': { en: 'Pod Leader:', te: 'పాడ్ లీడర్:' },
  'home.greeting': { en: '👋 Hii Rama', te: '👋 హాయ్ రామ' },
  'home.checkIn': { en: 'CHECK-IN', te: 'చెక్-ఇన్' },
  'home.checkOut': { en: 'CHECK-OUT', te: 'చెక్-అవుట్' },
  'home.scheduled': { en: 'Scheduled', te: 'అనుసూచితం' },
  'home.notCheckedIn': { en: 'Not checked in yet', te: 'ఇప్పటి వరకు చెక్-ఇన్ కాలేదు' },
  'home.checkedInAt': { en: 'Checked in at', te: 'చెక్-ఇన్ చేసిన సమయం' },
  'home.checkedOutAt': { en: 'Checked out at', te: 'చెక్-అవుట్ చేసిన సమయం' },
  'home.notCheckedOut': { en: 'Not checked out yet', te: 'ఇప్పటి వరకు చెక్-అవుట్ కాలేదు' },
  'home.swipeToCheckIn': { en: 'Swipe to Check In', te: 'చెక్-ఇన్ చేయడానికి స్వైప్ చేయండి' },
  'home.checkedInButton': { en: 'Checked In ✅', te: 'చెక్-ఇన్ అయింది ✅' },
  'home.swipeToCheckOut': { en: 'Swipe to Check Out', te: 'చెక్-అవుట్ చేయడానికి స్వైప్ చేయండి' },
  'home.checkedOutButton': { en: 'Checked Out ✅', te: 'చెక్-అవుట్ అయింది ✅' },
  'home.weatherTipsTitle': { en: "Today's Weather Tips", te: 'నేటి వాతావరణ సూచనలు' },
  'home.tip1': {
    en: 'Hot day ahead. Mulch around plants to keep soil moist and check livestock water troughs.',
    te: 'ఇవాళ వేడి ఎక్కువ. నేల తడిగా ఉండేందుకు మొక్కల చుట్టూ మల్చ్ చేయండి మరియు పశువుల నీటి తొట్లు పరిశీలించండి.',
  },
  'home.tip2': {
    en: 'Moderate winds today. Tie up tall crops and secure loose items in the field.',
    te: 'ఇవాళ మోస్తరు గాలులు. పొడవైన పంటలను కట్టి పెట్టండి మరియు పొలంలో ఉన్న విడి వస్తువులను సురక్షితం చేయండి.',
  },
  'home.modalAttendanceTitle': { en: 'Attendance', te: 'హాజరు' },
  'home.modalAttendanceSubtitle': {
    en: 'Choose an option to update your attendance.',
    te: 'మీ హాజరు నవీకరించడానికి ఒక ఎంపికను ఎంచుకోండి.',
  },
  'home.checkInNow': { en: 'Check In Now', te: 'ఇప్పుడే చెక్-ఇన్ చేయండి' },
  'home.checkOutNow': { en: 'Check Out Now', te: 'ఇప్పుడే చెక్-అవుట్ చేయండి' },
  'home.checkInDisabled': { en: 'Already checked in', te: 'ఇప్పటికే చెక్-ఇన్ చేశారు' },
  'home.checkOutDisabled': { en: 'Check in first', te: 'ముందుగా చెక్-ఇన్ చేయండి' },
  'home.close': { en: 'Close', te: 'మూసేయండి' },
  'home.summaryTitle': { en: 'Work Summary', te: 'పని సంగ్రహం' },
  'home.summaryCheckIn': { en: 'Check-In Time', te: 'చెక్-ఇన్ సమయం' },
  'home.summaryCheckOut': { en: 'Check-Out Time', te: 'చెక్-అవుట్ సమయం' },
  'home.summaryDate': { en: 'Date', te: 'తేదీ' },
  'home.summaryStatus': { en: 'Status', te: 'స్థితి' },
  'home.statusCheckedIn': { en: 'Checked In', te: 'చెక్-ఇన్ అయింది' },
  'home.statusCheckedOut': { en: 'Checked Out', te: 'చెక్-అవుట్ అయింది' },
  'home.statusPending': { en: 'Pending', te: 'పెండింగ్' },
  'week.Fri': { en: 'Fri', te: 'శుక్ర' },
  'week.Sat': { en: 'Sat', te: 'శని' },
  'week.Sun': { en: 'Sun', te: 'ఆది' },
  'week.Mon': { en: 'Mon', te: 'సోమ' },
  'week.Tue': { en: 'Tue', te: 'మంగళ' },
  'week.Wed': { en: 'Wed', te: 'బుధ' },
  'week.Thu': { en: 'Thu', te: 'గురు' },
  'month.JANUARY': { en: 'January', te: 'జనవరి' },
  'month.FEBRUARY': { en: 'February', te: 'ఫిబ్రవరి' },
  'month.MARCH': { en: 'March', te: 'మార్చి' },
  'month.APRIL': { en: 'April', te: 'ఏప్రిల్' },
  'month.MAY': { en: 'May', te: 'మే' },
  'month.JUNE': { en: 'June', te: 'జూన్' },
  'month.JULY': { en: 'July', te: 'జూలై' },
  'month.AUGUST': { en: 'August', te: 'ఆగస్టు' },
  'month.SEPTEMBER': { en: 'September', te: 'సెప్టెంబర్' },
  'month.OCTOBER': { en: 'October', te: 'అక్టోబర్' },
  'month.NOVEMBER': { en: 'November', te: 'నవంబర్' },
  'month.DECEMBER': { en: 'December', te: 'డిసెంబర్' },
  'task.title': { en: 'Tasks', te: 'పనులు' },
  'task.all': { en: 'All Tasks', te: 'అన్ని పనులు' },
  'task.completed': { en: 'Completed', te: 'పూర్తయినవి' },
  'task.pending': { en: 'Pending', te: 'విచారణలో' },
  'task.spray': { en: 'Spray Neem Oil', te: 'నేమ్ ఆయిల్ స్ప్రే చేయండి' },
  'task.water': { en: 'Water Crops', te: 'పంటలకు నీరు పోయండి' },
  'task.requiredMaterials': { en: 'Required Materials', te: 'అవసరమైన సామగ్రి' },
  'task.instructions': { en: 'Instructions', te: 'సూచనలు' },
  'task.addPhoto': { en: 'Add Photo', te: 'ఫోటో జోడించండి' },
  'task.capturePhoto': { en: 'Capture Photo', te: 'ఫోటో తీసుకోండి' },
  'task.minutes': { en: 'minutes', te: 'నిమిషాలు' },
  'task.block': { en: 'Block', te: 'బ్లాక్' },
  'task.plot': { en: 'Plot', te: 'ప్లాట్' },
  'task.dateLabel': { en: 'Tuesday, Oct 21, 2025', te: 'మంగళవారం, అక్టో 21, 2025' },
  'task.material.neemOil': { en: 'Neem oil', te: 'నేమ్ ఆయిల్' },
  'task.material.sprayBottle': { en: 'Spray bottle', te: 'స్ప్రే బాటిల్' },
  'task.material.water': { en: 'Water', te: 'నీరు' },
  'task.material.gloves': { en: 'Protective gloves', te: 'రక్షణాత్మక గ్లోవ్స్' },
  'task.material.waterHose': { en: 'Water hose', te: 'నీటి గొట్టం' },
  'task.material.sprinkler': { en: 'Sprinkler', te: 'స్ప్రింక్లర్' },
  'task.material.waterTimer': { en: 'Water timer', te: 'నీటి టైమర్' },
  'task.instruction.mixNeem': {
    en: 'Mix neem oil with water in a 2:1 ratio',
    te: 'నేమ్ ఆయిల్‌ను 2:1 నిష్పత్తిలో నీటితో కలపండి',
  },
  'task.instruction.fillSpray': {
    en: 'Fill the spray bottle with the mixture',
    te: 'మిశ్రమాన్ని స్ప్రే బాటిల్లో నింపండి',
  },
  'task.instruction.sprayEvenly': {
    en: 'Spray evenly on all plant leaves',
    te: 'అన్ని మొక్కల ఆకులపై సమానంగా స్ప్రే చేయండి',
  },
  'task.instruction.focusUnderside': {
    en: 'Focus on the underside of leaves where pests hide',
    te: 'పురుగులు దాగి ఉండే ఆకుల క్రింది భాగంపై దృష్టి పెట్టండి',
  },
  'task.instruction.avoidSun': {
    en: 'Avoid spraying during peak sunlight hours',
    te: 'ప్రఖరమైన సూర్యకాంతి సమయంలో స్ప్రే చేయకుండా ఉండండి',
  },
  'task.instruction.checkMoisture': {
    en: 'Check soil moisture before watering',
    te: 'నీరు పెట్టే ముందు నేల తేమను తనిఖీ చేయండి',
  },
  'task.instruction.waterBase': {
    en: 'Water at the base of plants, avoiding leaves',
    te: 'మొక్కల అడుగుభాగంలో నీరు పోయండి, ఆకులను తప్పించండి',
  },
  'task.instruction.waterTiming': {
    en: 'Water early morning or late evening',
    te: 'ఉదయం తొందరగా లేదా సాయంత్రం ఆలస్యంగా నీరుపోయండి',
  },
  'task.instruction.ensureDistribution': {
    en: 'Ensure even distribution across the plot',
    te: 'ప్లాట్ అంతటా సమంగా పంపిణీ అయ్యేలా చూడండి',
  },
  'task.instruction.monitorDrainage': {
    en: 'Monitor for proper drainage',
    te: 'సరైన నీటినిష్క్రమణ కోసం గమనించండి',
  },
  'task.detailsHeader': { en: 'Task Details', te: 'పని వివరాలు' },
  'response.header': { en: 'Response', te: 'స్పందన' },
  'response.answerText': {
    en: 'Based on your soil sensors, spray neem oil on plot A today. Temperature is optimal for application.',
    te: 'మీ నేల సెన్సార్ల ఆధారంగా, ఇవాళ ప్లాట్ A పై నేమ్ ఆయిల్ స్ప్రే చేయండి. ఉష్ణోగ్రత అప్లికేషన్‌కు అనుకూలంగా ఉంది.',
  },
  'response.voiceDuration': { en: '0:03', te: '0:03' },
  'response.messagePlaceholder': { en: 'Message', te: 'సందేశం' },
  'khetMitra.title': { en: 'Khet-Mitra', te: 'ఖేత్-మిత్ర' },
  'khetMitra.tapToSpeak': { en: 'Tap to speak', te: 'మాట్లాడటానికి ట్యాప్ చేయండి' },
  'khetMitra.trySaying': { en: '💡 Try saying:', te: '💡 ఇలా అడగండి:' },
  'khetMitra.example1': { en: 'What should I spray today?', te: 'ఇవాళ ఏం స్ప్రే చేయాలి?' },
  'khetMitra.example2': { en: 'How is the soil moisture?', te: 'నేల తేమ ఎలా ఉంది?' },
  'khetMitra.example3': { en: 'What pests should I watch for?', te: 'ఏటువంటి పురుగులను గమనించాలి?' },
  'khetMitra.example4': { en: 'When to harvest my vegetables?', te: 'నా కూరగాయలను ఎప్పుడు దిగుబడి తీసుకోవాలి?' },
  'khetMitra.example5': { en: 'What is the weather forecast?', te: 'వాతావరణ సూచన ఏమిటి?' },
  'khetMitra.example6': { en: 'How to improve soil condition?', te: 'నేల పరిస్థితిని ఎలా మెరుగుపరచాలి?' },
  'khetMitra.speakHint': { en: 'Speak clearly in Telugu or English', te: 'తెలుగు లేదా ఇంగ్లీష్ లో స్పష్టంగా మాట్లాడండి' },
  'khetMitra.voiceUnavailable': {
    en: 'Voice engine not available. Please type your question.',
    te: 'వాయిస్ ఇంజిన్ అందుబాటులో లేదు. దయచేసి మీ ప్రశ్నను టైప్ చేయండి.',
  },
  'khetMitra.permissionDenied': {
    en: 'Microphone permission denied. Please allow access.',
    te: 'మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. దయచేసి అనుమతించండి.',
  },
  'khetMitra.permissionBlocked': {
    en: 'Microphone permission permanently denied. Please enable it in Settings.',
    te: 'మైక్రోఫోన్ అనుమతి శాశ్వతంగా నిరాకరించబడింది. సెట్టింగ్‌లలో ప్రారంభించండి.',
  },
  'khetMitra.unableStart': {
    en: 'Unable to start voice recognition.',
    te: 'వాయిస్ గుర్తింపును ప్రారంభించలేకపోయాము.',
  },
  'khetMitra.settingsError': {
    en: 'Unable to open settings. Please enable microphone manually.',
    te: 'సెట్టింగ్‌లు తెరవలేకపోయాము. దయచేసి మైక్రోఫోన్‌ను మాన్యువల్‌గా ప్రారంభించండి.',
  },
  'khetMitra.askTitle': { en: 'Ask Khet-Mitra', te: 'ఖేత్-మిత్రను అడగండి' },
  'khetMitra.listeningTitle': { en: 'Listening…', te: 'వింటోంది…' },
  'khetMitra.inputPlaceholder': {
    en: 'Speak or type your question...',
    te: 'మీ ప్రశ్నను మాట్లాడండి లేదా టైప్ చేయండి...',
  },
  'common.openSettings': { en: 'Open Settings', te: 'సెట్టింగ్‌లు తెరవండి' },
  'incident.header': { en: 'Report Incident', te: 'ఘటన నివేదించండి' },
  'incident.type': { en: 'Incident Type (optional)', te: 'ఘటన రకం (ఐచ్చికం)' },
  'incident.typePlaceholder': { en: 'Choose or type an incident type...', te: 'ఘటన రకాన్ని ఎంచుకోండి లేదా టైప్ చేయండి...' },
  'incident.detailsSection': { en: 'Incident Details', te: 'ఘటన వివరాలు' },
  'incident.title': { en: 'Incident Title', te: 'ఘటన శీర్షిక' },
  'incident.titlePlaceholder': { en: 'Enter a brief title for the incident', te: 'ఘటనకు చిన్న శీర్షికను నమోదు చేయండి' },
  'incident.location': { en: 'Location', te: 'ప్రాంతం' },
  'incident.locationPlaceholder': {
    en: 'Enter the location where the incident occurred',
    te: 'ఘటన జరిగిన ప్రాంతాన్ని నమోదు చేయండి',
  },
  'incident.description': { en: 'Description', te: 'వివరణ' },
  'incident.descriptionPlaceholder': {
    en: 'Provide detailed description of the incident',
    te: 'ఘటన యొక్క వివరణాత్మక వివరాలను ఇవ్వండి',
  },
  'incident.photo': { en: 'Incident Photo', te: 'ఘటన ఫోటో' },
  'incident.takePhoto': { en: 'Take Photo', te: 'ఫోటో తీసుకోండి' },
  'incident.severity': { en: 'Severity Level', te: 'తీవ్రత స్థాయి' },
  'incident.severityLow': { en: 'Low', te: 'తక్కువ' },
  'incident.severityMedium': { en: 'Medium', te: 'మధ్యస్థ' },
  'incident.severityHigh': { en: 'High', te: 'అధిక' },
  'incident.submit': { en: 'Submit', te: 'సబ్మిట్ చేయండి' },
  'incident.submitSuccess': { en: 'Your incident details were submitted successfully!', te: 'మీ ఘటన వివరాలు విజయవంతంగా సమర్పించబడ్డాయి!' },
  'profile.title': { en: 'Profile', te: 'ప్రొఫైల్' },
  'profile.role': { en: '🚴 Farmer', te: '🚴 రైతు' },
  'profile.edit': { en: 'Edit Profile', te: 'ప్రొఫైల్ సవరించండి' },
  'profile.accountInfo': { en: 'Account Info', te: 'ఖాతా వివరాలు' },
  'profile.settings': { en: 'Settings', te: 'సెట్టింగ్‌లు' },
  'profile.changePassword': { en: 'Change Password', te: 'పాస్‌వర్డ్ మార్చండి' },
  'profile.changePasswordSubtitle': {
    en: 'Update your account password',
    te: 'మీ ఖాతా పాస్‌వర్డ్‌ను నవీకరించండి',
  },
  'profile.logout': { en: 'Logout', te: 'లాగౌట్' },
  'profile.logoutSubtitle': {
    en: 'Sign out of your account',
    te: 'మీ ఖాతా నుండి సైన్ అవుట్ అవండి',
  },
  'profile.emailLabel': { en: 'Email', te: 'ఈమెయిల్' },
  'profile.ageLabel': { en: 'Age', te: 'వయస్సు' },
  'profile.aadharLabel': { en: 'Aadhar', te: 'ఆధార్' },
  'profile.ageValue': { en: '46 years', te: '46 సంవత్సరాలు' },
  'common.cancel': { en: 'Cancel', te: 'రద్దు' },
  'common.ask': { en: 'Ask', te: 'అడగండి' },
  'common.send': { en: 'Send', te: 'పంపండి' },
  'common.language': { en: 'Select Language', te: 'భాషను ఎంచుకోండి' },
  'common.english': { en: 'English', te: 'ఇంగ్లీష్' },
  'common.telugu': { en: 'Telugu', te: 'తెలుగు' },
  'common.speakNow': { en: 'Speak now…', te: 'ఇప్పుడు మాట్లాడండి…' },
  'home.tab': { en: 'Home', te: 'హోమ్' },
  'task.tab': { en: 'Task', te: 'పని' },
  'khet.tab': { en: 'Khet-Mitra', te: 'ఖేత్-మిత్ర' },
  'incident.tab': { en: 'Incidents', te: 'ఘటనలు' },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<LanguageCode>('en');

  const t = (key: string) => translations[key]?.[language] ?? translations[key]?.en ?? key;

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t,
      availableLanguages: [
        { code: 'en' as LanguageCode, label: translations['common.english'][language] },
        { code: 'te' as LanguageCode, label: translations['common.telugu'][language] },
      ],
    }),
    [language]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
