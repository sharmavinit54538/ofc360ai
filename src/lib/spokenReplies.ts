import type {
  AccessRequest,
  Announcement,
  AnnouncementReceipt,
  AssetItem,
  AssetRequest,
  JobRequisition,
  Employee,
  IntentType,
  LeaveRequest,
  MaintenanceTicket,
  PayrollInput,
  UserRole,
} from '../types/hrms'

export type VoiceLang = 'en-IN' | 'hi-IN'

export interface SpokenPayload {
  employees: Employee[]
  leaveRequests: LeaveRequest[]
  payrollInputs: PayrollInput[]
  accessRequests: AccessRequest[]
  assets?: AssetItem[]
  assetRequests?: AssetRequest[]
  maintenanceTickets?: MaintenanceTicket[]
  announcements?: Announcement[]
  announcementReceipts?: AnnouncementReceipt[]
  jobRequisitions?: JobRequisition[]
  currentUser: Employee
  query?: string
  matchedEmployeeId?: string
  matchedEmployeeIds?: string[]
  isAccessRestricted?: boolean
  restrictedFeature?: string
}

export function formatINRSpoken(amount: number, lang: VoiceLang): string {
  if (amount >= 10000000) {
    const cr = (amount / 10000000).toFixed(2).replace(/\.00$/, '')
    return lang === 'hi-IN' ? `${cr} करोड़ रुपये` : `${cr} crore rupees`
  }
  if (amount >= 100000) {
    const lakh = (amount / 100000).toFixed(1).replace(/\.0$/, '')
    return lang === 'hi-IN' ? `${lakh} लाख रुपये` : `${lakh} lakh rupees`
  }
  if (amount >= 1000) {
    const k = Math.round(amount / 1000)
    return lang === 'hi-IN' ? `${k} हजार रुपये` : `${k} thousand rupees`
  }
  return lang === 'hi-IN' ? `${Math.round(amount)} रुपये` : `${Math.round(amount)} rupees`
}

export function buildSpokenReply(
  intent: IntentType,
  payload: SpokenPayload,
  role: UserRole,
  lang: VoiceLang
): string {
  const {
    employees,
    leaveRequests,
    payrollInputs,
    accessRequests,
    currentUser,
    matchedEmployeeId,
    matchedEmployeeIds,
    isAccessRestricted,
    restrictedFeature,
    query,
  } = payload

  const hi = lang === 'hi-IN'

  if (isAccessRestricted) {
    const label = restrictedFeature ?? 'this action'
    return hi
      ? `माफ कीजिए, आपके मौजूदा रोल को ${label} का एक्सेस नहीं है। आप रोल बदलकर इसे देख सकते हैं।`
      : `Sorry, your current role does not have permission for ${label}. You can switch roles in the sidebar if needed.`
  }

  const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending').length
  const pendingPayroll = payrollInputs.filter((p) => p.status === 'Pending').length
  const pendingAccess = accessRequests.filter((a) => a.status === 'Pending').length
  const presentToday = employees.filter((e) => e.checkedInToday).length
  const monthlyPayroll = Math.round(employees.reduce((s, e) => s + e.annualCtc, 0) / 12)

  switch (intent) {
    case 'dashboard': {
      if (role === 'hr-admin') {
        return hi
          ? `आपका एचआर एडमिन डैशबोर्ड खुल गया है। अभी कुल ${employees.length} कर्मचारी हैं, ${presentToday} आज प्रेजेंट हैं, और ${pendingLeaves} लीव अप्रूवल पेंडिंग हैं।`
          : `Your HR Admin dashboard is open. There are ${employees.length} employees, ${presentToday} present today, and ${pendingLeaves} pending leave approvals.`
      }
      if (role === 'executive') {
        return hi
          ? `एग्जीक्यूटिव समरी तैयार है। कुल हेडकाउंट ${employees.length} है और मंथली पेरोल रन रेट ${formatINRSpoken(monthlyPayroll, lang)} है।`
          : `Your executive summary is ready. Total headcount is ${employees.length}, with a monthly payroll run rate of ${formatINRSpoken(monthlyPayroll, lang)}.`
      }
      if (role === 'manager') {
        const team = employees.filter((e) => e.managerId === currentUser.id)
        const teamPresent = team.filter((e) => e.checkedInToday).length
        return hi
          ? `आपकी टीम डैशबोर्ड खुल गई है। ${team.length} डायरेक्ट रिपोर्ट्स में से ${teamPresent} आज ऑनलाइन हैं।`
          : `Your team dashboard is open. ${teamPresent} of your ${team.length} direct reports are checked in today.`
      }
      if (role === 'it-admin') {
        return hi
          ? `आईटी और सिक्योरिटी डैशबोर्ड तैयार है। ${employees.length} डिवाइस असाइन हैं और ${pendingAccess} एसएसओ रिक्वेस्ट पेंडिंग हैं।`
          : `Your IT dashboard is ready. ${employees.length} devices are assigned and ${pendingAccess} SSO access requests are pending.`
      }
      const statusText = currentUser.checkedInToday ? 'checked in' : 'not checked in yet'
      return hi
        ? `नमस्ते ${currentUser.name.split(' ')[0]}। आपके पास ${currentUser.leaveBalance.cl} कैजुअल और ${currentUser.leaveBalance.sl} सिक लीव बाकी हैं।`
        : `Hi ${currentUser.name.split(' ')[0]}. You are ${statusText}, with ${currentUser.leaveBalance.cl} casual and ${currentUser.leaveBalance.sl} sick leaves remaining.`
    }

    case 'search-employee': {
      if (matchedEmployeeId) {
        const emp = employees.find((e) => e.id === matchedEmployeeId)
        if (emp) {
          return hi
            ? `${emp.name} की प्रोफाइल मिल गई है। वे ${emp.department} में ${emp.designation} हैं और ${emp.location} से काम करते हैं। पूरा कार्ड स्क्रीन पर तैयार है।`
            : `I found ${emp.name}. They are ${emp.designation} in ${emp.department}, based in ${emp.location}. The full profile card is ready.`
        }
      }
      const count = matchedEmployeeIds?.length ?? 0
      return hi
        ? `${query ?? 'आपकी सर्च'} के लिए ${count} कर्मचारी मिले हैं। आप कार्ड देखकर किसी को भी चुन सकते हैं।`
        : `I found ${count} matching employees for ${query ?? 'your search'}. Tap view card to pick one.`
    }

    case 'add-employee':
      return hi
        ? `नया कर्मचारी जोड़ने का फॉर्म स्क्रीन पर तैयार है। डिटेल्स भरने के लिए व्यू कार्ड पर टैप करें।`
        : `The Add Employee form is open on screen. Tap view card to fill in the details.`

    case 'org-tree':
      return hi
        ? `ऑफिस360 का 3D ऑर्बिटल ऑर्ग ट्री तैयार है। इसमें कुल ${employees.length} लाइव प्रोफाइल्स जुड़ी हैं।`
        : `Ofc360’s 3D Orbital Org Tree is ready to explore with ${employees.length} live profiles.`

    case 'payroll': {
      if (role === 'employee') {
        const net = Math.round((currentUser.annualCtc / 12) * 0.88)
        return hi
          ? `आपकी अनुमानित मंथली नेट सैलरी ${formatINRSpoken(net, lang)} है। पूरी पेस्लिप कार्ड में तैयार है।`
          : `Your estimated monthly net pay is ${formatINRSpoken(net, lang)}. Your full payslip card is ready on screen.`
      }
      if (role === 'manager') {
        return hi
          ? `टीम के ${pendingPayroll} वेरिएबल इनपुट्स और रीइम्बर्समेंट रिव्यू के लिए तैयार हैं।`
          : `There are ${pendingPayroll} team variable inputs pending review.`
      }
      if (role === 'it-admin') {
        return hi
          ? `कंपनी पेरोल फाइनेंशियल्स आपके रोल के लिए रिस्ट्रिक्टेड हैं। आप अपनी पेस्लिप और क्लेम्स देख सकते हैं।`
          : `Company payroll financials are restricted for IT Admin. You can view your own payslips and claims.`
      }
      return hi
        ? `पेरोल सुइट खुल गया है। अभी दिसंबर 2026 का साइकिल वैलिडेशन में है और अनुमानित मंथली पेरोल ${formatINRSpoken(monthlyPayroll, lang)} है।`
        : `Payroll Suite is open. The December 2026 cycle is in validation with estimated monthly payroll of ${formatINRSpoken(monthlyPayroll, lang)}.`
    }

    case 'analytics': {
      if (role === 'employee') {
        return hi
          ? `ऑर्गनाइजेशन एनालिटिक्स आपके रोल के लिए रिस्ट्रिक्टेड हैं। आप अपना डैशबोर्ड देख सकते हैं।`
          : `Organization analytics are restricted for your role. You can check your personal dashboard instead.`
      }
      if (role === 'it-admin') {
        const inRepair = (payload.assets ?? []).filter((a) => a.status === 'In Repair').length
        return hi
          ? `ऑपरेशनल एनालिटिक्स खुले हैं। अभी ${inRepair} डिवाइस रिपेयर में हैं।`
          : `Operational analytics are open. Currently ${inRepair} devices are in repair.`
      }
      const openReqs = (payload.jobRequisitions ?? []).filter((r) => r.status === 'Open').length
      if (role === 'manager') {
        return hi
          ? `टीम अटेंडेंस और आपके डिपार्टमेंट की ओपन हायरिंग रोल्स स्क्रीन पर तैयार हैं।`
          : `Team attendance analytics and your department’s open roles are ready on screen.`
      }
      return hi
        ? `एनालिटिक्स सेंटर खुल गया है। अभी ${openReqs} ओपन हायरिंग रोल्स हैं और अनुमानित मंथली पेरोल लगभग ${formatINRSpoken(monthlyPayroll, lang)} है।`
        : `Analytics Center is open. There are ${openReqs} open hiring roles and estimated monthly payroll is around ${formatINRSpoken(monthlyPayroll, lang)}.`
    }

    case 'announcements': {
      const anns = (payload.announcements ?? []).filter((a) => a.status === 'Published')
      const recs = payload.announcementReceipts ?? []
      const unread = anns.filter(
        (a) => !recs.some((r) => r.announcementId === a.id && r.employeeId === currentUser.id && r.readAt)
      )
      const pinned = anns.find((a) => a.pinned)
      if (role === 'hr-admin' || role === 'executive') {
        const ackNeeded = anns.filter((a) => a.requireAcknowledgement).length
        return hi
          ? `नोटिसबोर्ड खुला है। ${anns.filter((a) => a.pinned).length} पिन्ड नोटिस हैं और ${ackNeeded} पॉलिसी अपडेट के लिए एकनॉलेजमेंट जरूरी है।`
          : `Announcements are open. There are ${anns.filter((a) => a.pinned).length} pinned notices and ${ackNeeded} requiring acknowledgement.`
      }
      if (pinned) {
        return hi
          ? `आपके पास ${unread.length} अनरीड नोटिस हैं। ताजा अपडेट: ${pinned.title}।`
          : `You have ${unread.length} unread notice${unread.length === 1 ? '' : 's'}. Latest pinned update: ${pinned.title}.`
      }
      return hi
        ? `आपके पास ${unread.length} अनरीड नोटिस हैं।`
        : `You have ${unread.length} unread notice${unread.length === 1 ? '' : 's'}.`
    }

    case 'assets': {
      const allAssets = payload.assets ?? []
      const allReqs = payload.assetRequests ?? []
      if (role === 'employee') {
        const mine = allAssets.filter((a) => a.assignedToEmployeeId === currentUser.id)
        const names = mine.map((a) => a.name).join(', ')
        return hi
          ? mine.length > 0
            ? `आपके नाम ${mine.length} डिवाइस असाइन हैं: ${names}।`
            : `अभी आपके नाम कोई डिवाइस असाइन नहीं है।`
          : mine.length > 0
          ? `You have ${mine.length} assigned device${mine.length > 1 ? 's' : ''}: ${names}.`
          : `You do not have any assigned devices right now.`
      }
      if (role === 'it-admin') {
        const inStock = allAssets.filter((a) => a.status === 'In Stock').length
        const inRepair = allAssets.filter((a) => a.status === 'In Repair').length
        const pendingReq = allReqs.filter((r) =>
          r.status === 'Pending IT' || r.status === 'Pending HR' || r.status === 'Pending Manager'
        ).length
        return hi
          ? `एसेट इन्वेंटरी खुली है। ${inStock} इन स्टॉक, ${inRepair} रिपेयर में, और ${pendingReq} रिक्वेस्ट पेंडिंग हैं।`
          : `Asset inventory is open. There are ${inStock} in stock, ${inRepair} in repair, and ${pendingReq} pending requests.`
      }
      if (role === 'executive') {
        const totalCost = allAssets.reduce((s, a) => s + a.purchaseCostINR, 0)
        const assignedCount = allAssets.filter((a) => a.status === 'Assigned').length
        const util = allAssets.length ? Math.round((assignedCount / allAssets.length) * 100) : 0
        return hi
          ? `कुल एसेट वैल्यू लगभग ${formatINRSpoken(totalCost, lang)} है और यूटिलाइजेशन ${util} प्रतिशत है।`
          : `Total estimated asset purchase value is ${formatINRSpoken(totalCost, lang)}, with ${util} percent utilization.`
      }
      if (role === 'hr-admin') {
        const unack = allAssets.filter((a) => a.ackStatus === 'Pending').length
        const offboardIds = new Set(employees.filter((e) => e.status === 'Offboarding').map((e) => e.id))
        const pendingClear = allAssets.filter(
          (a) => a.assignedToEmployeeId && offboardIds.has(a.assignedToEmployeeId)
        ).length
        return hi
          ? `एसेट क्लीयरेंस खुला है। ${pendingClear} ऑफबोर्डिंग डिवाइस रिटर्न बाकी हैं और ${unack} हैंडओवर अनएकनॉलेज्ड हैं।`
          : `Asset management is open. There are ${pendingClear} offboarding devices pending return and ${unack} unacknowledged handovers.`
      }
      return hi
        ? `आपकी टीम के एसेट कार्ड खुल गए हैं।`
        : `Your team’s asset view is open.`
    }

    case 'onboarding':
      return hi
        ? `ऑनबोर्डिंग और प्री-बोर्डिंग जर्नी खुल गई है।`
        : `Onboarding and pre-boarding journeys are open.`

    case 'shifts':
      return hi
        ? `शिफ्ट, रोस्टर और टाइमशीट खुल गए हैं।`
        : `Shifts, Roster, and Timesheet management is open.`

    case 'governance': {
      // STRICT PRIVACY RULE: Never speak POSH case details, grievance content, or tracking codes aloud.
      if (role === 'hr-admin' || role === 'executive') {
        return hi
          ? `गवर्नेंस सुइट खुल गया है। आप पॉलिसी एक्नॉलेजमेंट, ट्रेनिंग और ऑडिट कैलेंडर देख सकते हैं।`
          : `Governance suite is open. You can check policy acknowledgements, trainings, and upcoming audit reminders.`
      }
      return hi
        ? `कल्चर हैंडबुक और पॉलिसीज़ खुल गई हैं। आप पेंडिंग पॉलिसी और ट्रेनिंग पूरी कर सकते हैं।`
        : `Culture Handbook and Policies are open. You can review pending policies and mandatory trainings.`
    }

    case 'offboarding': {
      if (role === 'hr-admin' || role === 'executive') {
        return hi
          ? `ऑफबोर्डिंग और एग्जिट मैनेजमेंट खुल गया है। आप क्लियरेंस प्रोग्रेस और नोटिस रिक्वेस्ट देख सकते हैं।`
          : `Offboarding and exit management is open. You can review active exits and clearance checklists.`
      }
      if (role === 'it-admin') {
        return hi
          ? `आईटी एग्जिट क्लियरेंस कतार खुल गई है। आप एसएसओ और एसेट रिटर्न ट्रैक कर सकते हैं।`
          : `IT exit clearance queue is open. You can manage pending SSO, license, and asset returns.`
      }
      if (role === 'manager') {
        return hi
          ? `आपकी टीम का एग्जिट और केटी हैंडओवर व्यू खुल गया है।`
          : `Your team handover and exit checklist view is open.`
      }
      return hi
        ? `आपका ऑफबोर्डिंग और रेजिग्नेशन पेज खुल गया है।`
        : `Your resignation and exit checklist view is open.`
    }

    case 'celebrations':
      return hi
        ? `आने वाले जन्मदिन और वर्क एनिवर्सरी की सूची तैयार है।`
        : `Upcoming team birthdays and work anniversaries are open on screen.`

    case 'greeting-settings':
      return hi
        ? `ग्रीटिंग और भाषा सेटिंग्स खुल गई हैं।`
        : `Greeting and language settings are open.`

    case 'plugins':
      return hi
        ? `एप्स और प्लगइन्स मैनेजर खुल गया है। आप किसी भी ऑप्शनल मॉड्यूल को कभी भी ऑन या ऑफ कर सकते हैं।`
        : `Apps and Plugins manager is open. You can enable or disable optional modules anytime.`

    case 'performance': {
      if (role === 'hr-admin' || role === 'executive') {
        return hi
          ? `परफॉर्मेंस और ओकेआर सुइट खुल गया है। आप रिव्यू साइकिल, कैलिब्रेशन और टीम प्रोग्रेस देख सकते हैं।`
          : `Performance and OKRs is open. You can review cycle progress, calibration, and team coaching plans.`
      }
      if (role === 'manager') {
        return hi
          ? `आपका टीम परफॉर्मेंस व्यू खुल गया है। आप टीम के गोल्स, पेंडिंग रिव्यू और वन-ऑन-वन नोट्स देख सकते हैं।`
          : `Your team performance view is open. You can review team goals, pending appraisals, and 1:1 check-ins.`
      }
      return hi
        ? `आपके गोल्स और रिव्यू खुल गए हैं। आप अपने ओकेआर अपडेट कर सकते हैं, सेल्फ-रिव्यू भर सकते हैं और कुडोस दे सकते हैं।`
        : `Your goals and reviews are open. You can check in on OKRs, complete your self-review, or send kudos.`
    }

    case 'recruitment': {
      const openRoles = payload.jobRequisitions?.filter((r) => r.status === 'Open').length ?? 0
      if (role === 'hr-admin' || role === 'executive') {
        return hi
          ? `रिक्रूटमेंट और एटीएस खुल गया है। अभी ${openRoles} ओपन रोल सक्रिय हैं।`
          : `Recruitment and ATS is open. There are ${openRoles} open roles active right now.`
      }
      if (role === 'manager') {
        return hi
          ? `आपका टीम हायरिंग व्यू खुल गया है। आप अपनी टीम के ओपन रोल और इंटरव्यू स्कोरकार्ड देख सकते हैं।`
          : `Your department hiring view is open. You can review open roles and pending interview scorecards.`
      }
      return hi
        ? `करियर्स और रेफरल पोर्टल खुल गया है। अभी ${openRoles} रोल रेफरल के लिए खुले हैं।`
        : `The Careers and Referrals portal is open. There are ${openRoles} open roles you can refer friends to.`
    }

    case 'documents': {
      if (role === 'hr-admin' || role === 'executive') {
        return hi
          ? `डॉक्यूमेंट जनरेटर और आईडी कार्ड स्टूडियो खुल गया है। आप लेटर्स बना सकते हैं, टेम्प्लेट्स मैनेज कर सकते हैं, और बल्क आईडी कार्ड प्रिंट कर सकते हैं।`
          : `Documents and ID Card Studio is open. You can generate letters, manage templates, or print ID cards right inside the card.`
      }
      if (role === 'it-admin') {
        return hi
          ? `आईडी कार्ड स्टूडियो खुल गया है। आप एम्प्लॉयी आईडी कार्ड्स इश्यू, रीइश्यू और प्रिंट कर सकते हैं।`
          : `ID Card Studio is open. You can manage, link access tags, and print employee ID cards.`
      }
      return hi
        ? `आपके डॉक्यूमेंट्स और आईडी कार्ड व्यू खुल गया है। आप अपना एक्टिव आईडी कार्ड देख या डाउनलोड कर सकते हैं और नए लेटर की रिक्वेस्ट भेज सकते हैं।`
        : `Your Documents and ID Card view is open. You can view your active ID card, see issued letters, or submit a document request.`
    }

    case 'trust-center':
      return hi
        ? `हरचिक का सिक्योरिटी और ट्रस्ट सेंटर खुला है। आप रोल परमिशन्स, फेस और लोकेशन प्राइवेसी चेक कर सकते हैं और अपना डेटा कंट्रोल कर सकते हैं।`
        : `Ofc360’s Security and Trust Center is open. You can check role permissions, face and location privacy, and manage your own data controls.`

    case 'smart-attendance':
      return hi
        ? `स्मार्ट अटेंडेंस कार्ड खुल गया है। चेक इन करने के लिए कैमरे में देखें और अपनी लोकेशन कन्फर्म करें।`
        : `Attendance card is open. Look at the camera and confirm your location to check in or out.`

    case 'attendance-leave':
      return hi
        ? `अटेंडेंस और लीव कार्ड खुल गया है। अभी ${pendingLeaves} लीव रिक्वेस्ट पेंडिंग हैं।`
        : `Attendance and leave is open. There are ${pendingLeaves} pending leave requests. You can apply or approve right inside the card.`

    case 'directory':
      return hi
        ? `पूरी डायरेक्टरी तैयार है, जिसमें कुल ${employees.length} कर्मचारी शामिल हैं।`
        : `The full directory is open with ${employees.length} employees across Jaipur HQ and remote hubs.`

    case 'it-access':
      return hi
        ? `आईटी और एसएसओ एक्सेस कार्ड खुल गया है। ${pendingAccess} रिक्वेस्ट पेंडिंग हैं, जो सुरक्षित रूप से रीड ओनली मोड में हैं।`
        : `IT and SSO access is open. ${pendingAccess} requests are pending under the safe read-only default.`

    case 'helpdesk':
      return hi
        ? `एचआर और आईटी हेल्पडेस्क खुल गया है। आप टिकट बना सकते हैं, एफएक्यू देख सकते हैं या एसएलए स्थिति जांच सकते हैं।`
        : `HR and IT Helpdesk is open. You can raise a ticket, check instant FAQ answers, or review SLA health.`

    case 'travel':
      return hi
        ? `ट्रेवल और एडवांस एक्सपेंस डेस्क खुल गया है। आप ट्रिप रिक्वेस्ट, माइलेज क्लेम और एडवांस सेटलमेंट देख सकते हैं।`
        : `Travel and Advance Expense Desk is open. You can raise trips, calculate mileage, or reconcile advances.`

    case 'booking':
      return hi
        ? `रूम, डेस्क और पार्किंग बुकिंग खुल गया है। आप मीटिंग रूम, हॉट डेस्क या ईवी पार्किंग बुक कर सकते हैं।`
        : `Room, Desk and Parking Booking is open. You can check availability and book conflict-free spaces.`

    case 'lms':
      return hi
        ? `एलएमएस और स्किल मैट्रिक्स खुल गया है। आप कोर्स कर सकते हैं, सर्टिफिकेशन और स्किल गैप देख सकते हैं।`
        : `LMS and Skill Matrix is open. Explore courses, check skill gaps, or track certifications and learning budgets.`

    case 'field-visits':
      return hi
        ? `फील्ड सेल्स और क्लाइंट विजिट ट्रैकर खुल गया है। लोकेशन केवल चेक-इन और चेक-आउट के समय ही ली जाती है।`
        : `Field Sales and Client Visit Tracker is open. Location is captured only when you explicitly check in or out.`

    case 'canteen':
      return hi
        ? `कैंटीन, मील और इवेंट पास खुल गया है। आप आज का मेनू, आरएसवीपी और अपना मील टोकन देख सकते हैं।`
        : `Canteen, Meals and Event Passes is open. You can opt in for meals, RSVP to office events, or view your digital pass.`

    case 'branding':
      return hi
        ? `अपीयरेंस और ब्रांडिंग सेटिंग्स खुल गई हैं। आप लाइट या डार्क मोड बदल सकते हैं।`
        : `Appearance and branding settings are ready. You can switch between Light, Dark, or System mode.`

    case 'help':
      return hi
        ? `आप मुझसे डैशबोर्ड, नया कर्मचारी जोड़ने, किसी की प्रोफाइल सर्च करने, ऑर्ग ट्री, पेरोल या लीव के बारे में पूछ सकते हैं।`
        : `You can ask me for your dashboard, add a new employee, search anyone, open the org tree, review payroll, or manage leaves.`

    case 'fallback':
    default:
      return hi
        ? `मैं वह ठीक से समझ नहीं पाया। आप डैशबोर्ड, कर्मचारी सर्च या ऑर्ग ट्री बोलकर ट्राई कर सकते हैं।`
        : `I didn’t quite catch that. Try asking for your dashboard, searching an employee, or opening the org tree.`
  }
}
