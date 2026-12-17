/* v4.0.0 Real-Voice Audio Engine (3,048 Word Index + Pure-JS ZIP Importer + BYOK Gemini TTS + Theme System) */
/* ==========================================================================
   v4.0.0 Full Real-Voice Audio Engine + Theme + ZIP Importer + Gemini RP TTS
   ========================================================================== */
const V4_WORD_INDEX = {"a": "w_0001", "aboard": "w_0002", "about": "w_0003", "above": "w_0004", "absolutely": "w_0005", "absorb": "w_0006", "accept": "w_0007", "acceptance": "w_0008", "access": "w_0009", "account": "w_0010", "accounts": "w_0011", "accrual": "w_0012", "accrue": "w_0013", "accurate": "w_0014", "accurately": "w_0015", "across": "w_0016", "act": "w_0017", "active": "w_0018", "actual": "w_0019", "actually": "w_0020", "add": "w_0021", "add-ons": "w_0022", "added": "w_0023", "addendum": "w_0024", "adding": "w_0025", "additional": "w_0026", "address": "w_0027", "adds": "w_0028", "adjustment": "w_0029", "admin": "w_0030", "administer": "w_0031", "advances": "w_0032", "advertise": "w_0033", "advice": "w_0034", "afford": "w_0035", "afraid": "w_0036", "after": "w_0037", "afternoon": "w_0038", "again": "w_0039", "against": "w_0040", "agenda": "w_0041", "ago": "w_0042", "agree": "w_0043", "agreed": "w_0044", "agreement": "w_0045", "ah": "w_0046", "ahead": "w_0047", "ai": "w_0048", "airport": "w_0049", "alerting": "w_0050", "alex": "w_0051", "aligned": "w_0052", "alignment": "w_0053", "all": "w_0054", "allocate": "w_0055", "allocation": "w_0056", "allow": "w_0057", "almost": "w_0058", "alone": "w_0059", "already": "w_0060", "alright": "w_0061", "also": "w_0062", "always": "w_0063", "amend": "w_0064", "amendment": "w_0065", "amortization": "w_0066", "an": "w_0067", "analysis": "w_0068", "analytics": "w_0069", "ancillary": "w_0070", "and": "w_0071", "angle": "w_0072", "announce": "w_0073", "annual": "w_0074", "annualized": "w_0075", "anonymization": "w_0076", "another": "w_0077", "answer": "w_0078", "any": "w_0079", "anymore": "w_0080", "anyone": "w_0081", "anything": "w_0082", "anytime": "w_0083", "anyway": "w_0084", "ap": "w_0085", "apac": "w_0086", "api": "w_0087", "appendix": "w_0088", "appraisal": "w_0089", "appreciate": "w_0090", "approach": "w_0091", "approval": "w_0092", "approve": "w_0093", "approved": "w_0094", "approver": "w_0095", "ar": "w_0096", "arbitration": "w_0097", "architecture": "w_0098", "archival": "w_0099", "are": "w_0100", "argue": "w_0101", "around": "w_0102", "arrangement": "w_0103", "article": "w_0104", "artificial": "w_0105", "as": "w_0106", "ask": "w_0107", "asked": "w_0108", "asking": "w_0109", "asks": "w_0110", "asset": "w_0111", "asset-management": "w_0112", "assign": "w_0113", "assignment": "w_0114", "assume": "w_0115", "assumptions": "w_0116", "at": "w_0117", "attack": "w_0118", "attitude": "w_0119", "audit": "w_0120", "audit-trail": "w_0121", "auditor": "w_0122", "auditors": "w_0123", "audits": "w_0124", "authority": "w_0125", "auto-renewal": "w_0126", "automatic": "w_0127", "automation": "w_0128", "availability": "w_0129", "available": "w_0130", "avoidance": "w_0131", "award": "w_0132", "aware": "w_0133", "away": "w_0134", "back": "w_0135", "backed": "w_0136", "background": "w_0137", "backlog": "w_0138", "backup": "w_0139", "backups": "w_0140", "bad": "w_0141", "badly": "w_0142", "balance": "w_0143", "balance-sheet": "w_0144", "band-aid": "w_0145", "bandwidth": "w_0146", "bank": "w_0147", "bankruptcy": "w_0148", "bar": "w_0149", "barely": "w_0150", "bargain": "w_0151", "base": "w_0152", "baseline": "w_0153", "basic": "w_0154", "basis": "w_0155", "basket": "w_0156", "batch": "w_0157", "batna": "w_0158", "be": "w_0159", "beat": "w_0160", "because": "w_0161", "become": "w_0162", "been": "w_0163", "before": "w_0164", "behind": "w_0165", "being": "w_0166", "bells": "w_0167", "belong": "w_0168", "belongs": "w_0169", "below": "w_0170", "bench": "w_0171", "benchmark": "w_0172", "benchmarked": "w_0173", "benchmarking": "w_0174", "benchmarks": "w_0175", "benefit": "w_0176", "best": "w_0177", "best-in-class": "w_0178", "better": "w_0179", "between": "w_0180", "bid": "w_0181", "bidder": "w_0182", "bidders": "w_0183", "bidding": "w_0184", "bids": "w_0185", "big": "w_0186", "bilateral": "w_0187", "bill": "w_0188", "billed": "w_0189", "billing": "w_0190", "bills": "w_0191", "binding": "w_0192", "bit": "w_0193", "bite": "w_0194", "black-box": "w_0195", "blackout": "w_0196", "blank": "w_0197", "blended": "w_0198", "blind": "w_0199", "blip": "w_0200", "block": "w_0201", "blown": "w_0202", "blows": "w_0203", "blunt": "w_0204", "board": "w_0205", "boat": "w_0206", "bomb": "w_0207", "books": "w_0208", "boost": "w_0209", "both": "w_0210", "bottleneck": "w_0211", "bottom": "w_0212", "brakes": "w_0213", "brand": "w_0214", "breach": "w_0215", "breach-notification": "w_0216", "breaches": "w_0217", "bread-and-butter": "w_0218", "break": "w_0219", "breakdown": "w_0220", "breaks": "w_0221", "bribery": "w_0222", "bridge": "w_0223", "brief": "w_0224", "bring": "w_0225", "bringing": "w_0226", "brings": "w_0227", "broad": "w_0228", "broadly": "w_0229", "broken": "w_0230", "brought": "w_0231", "budget": "w_0232", "budgeted": "w_0233", "budgeting": "w_0234", "buffer": "w_0235", "bugs": "w_0236", "build": "w_0237", "building": "w_0238", "builds": "w_0239", "built": "w_0240", "bundle": "w_0241", "bundling": "w_0242", "buried": "w_0243", "buries": "w_0244", "burn": "w_0245", "burn-rate": "w_0246", "bury": "w_0247", "business": "w_0248", "but": "w_0249", "buy": "w_0250", "buyers": "w_0251", "buying": "w_0252", "buys": "w_0253", "by": "w_0254", "bypassed": "w_0255", "call": "w_0256", "came": "w_0257", "can": "w_0258", "can't": "w_0259", "cap": "w_0260", "capacity": "w_0261", "capex": "w_0262", "capital": "w_0263", "capped": "w_0264", "car": "w_0265", "card": "w_0266", "care": "w_0267", "careful": "w_0268", "carry": "w_0269", "carrying": "w_0270", "carved": "w_0271", "case": "w_0272", "cash": "w_0273", "cashflow": "w_0274", "catalogue": "w_0275", "catch": "w_0276", "category": "w_0277", "caught": "w_0278", "cause": "w_0279", "ceiling": "w_0280", "cent": "w_0281", "center": "w_0282", "certificate": "w_0283", "certified": "w_0284", "cfo": "w_0285", "chain": "w_0286", "challenger": "w_0287", "champagne": "w_0288", "chance": "w_0289", "change": "w_0290", "charge": "w_0291", "chargeback": "w_0292", "charges": "w_0293", "chase": "w_0294", "chasing": "w_0295", "cheap": "w_0296", "check": "w_0297", "checked": "w_0298", "checklist": "w_0299", "checks": "w_0300", "circulated": "w_0301", "city": "w_0302", "claim": "w_0303", "clarification": "w_0304", "classic": "w_0305", "clause": "w_0306", "clauses": "w_0307", "clean": "w_0308", "cleaned": "w_0309", "cleaner": "w_0310", "cleanly": "w_0311", "clear": "w_0312", "clearance": "w_0313", "clearer": "w_0314", "clearly": "w_0315", "clears": "w_0316", "client": "w_0317", "clients": "w_0318", "climbing": "w_0319", "close": "w_0320", "closes": "w_0321", "cloud": "w_0322", "club": "w_0323", "cluster": "w_0324", "clusters": "w_0325", "code": "w_0326", "codes": "w_0327", "coffee": "w_0328", "cold": "w_0329", "collateral": "w_0330", "collects": "w_0331", "come": "w_0332", "comes": "w_0333", "comfort": "w_0334", "comfortable": "w_0335", "coming": "w_0336", "commit": "w_0337", "commitment": "w_0338", "commitments": "w_0339", "committed": "w_0340", "committee": "w_0341", "companies": "w_0342", "company": "w_0343", "compare": "w_0344", "compared": "w_0345", "competing": "w_0346", "competitive": "w_0347", "competitor": "w_0348", "complete": "w_0349", "compliance": "w_0350", "compliant": "w_0351", "component": "w_0352", "components": "w_0353", "compute": "w_0354", "compute-node": "w_0355", "concentration": "w_0356", "concern": "w_0357", "concerns": "w_0358", "concession": "w_0359", "conduct": "w_0360", "confident": "w_0361", "confidentiality": "w_0362", "configuration": "w_0363", "conflict": "w_0364", "conflict-of-interest": "w_0365", "congestion": "w_0366", "connect": "w_0367", "connections": "w_0368", "consent": "w_0369", "consequences": "w_0370", "consolidate": "w_0371", "consolidated": "w_0372", "consolidation": "w_0373", "consultants": "w_0374", "contact": "w_0375", "container": "w_0376", "contingency": "w_0377", "contract": "w_0378", "contracts": "w_0379", "control": "w_0380", "controller": "w_0381", "controls": "w_0382", "convenience": "w_0383", "conversation": "w_0384", "conversations": "w_0385", "cook": "w_0386", "cooperate": "w_0387", "coordinating": "w_0388", "copy": "w_0389", "copyright": "w_0390", "core": "w_0391", "corner": "w_0392", "corporate": "w_0393", "correct": "w_0394", "corrected": "w_0395", "cost": "w_0396", "cost-avoidance": "w_0397", "cost-reduction": "w_0398", "costing": "w_0399", "costs": "w_0400", "could": "w_0401", "count": "w_0402", "counteroffer": "w_0403", "country": "w_0404", "counts": "w_0405", "couple": "w_0406", "course": "w_0407", "court": "w_0408", "cover": "w_0409", "covered": "w_0410", "covers": "w_0411", "cpi": "w_0412", "crash": "w_0413", "creates": "w_0414", "credit": "w_0415", "credit-limit": "w_0416", "credit-note": "w_0417", "credits": "w_0418", "creditworthy": "w_0419", "creep": "w_0420", "crime": "w_0421", "criminal": "w_0422", "criteria": "w_0423", "critical": "w_0424", "crm": "w_0425", "cross-border": "w_0426", "cross-check": "w_0427", "crying": "w_0428", "cure": "w_0429", "cure-period": "w_0430", "currency": "w_0431", "current": "w_0432", "custom": "w_0433", "customer": "w_0434", "customers": "w_0435", "customization": "w_0436", "customs": "w_0437", "cut": "w_0438", "cutover": "w_0439", "cuts": "w_0440", "cyber": "w_0441", "cybersecurity": "w_0442", "cycle": "w_0443", "daily": "w_0444", "data": "w_0445", "data-residency": "w_0446", "data-sovereignty": "w_0447", "database": "w_0448", "date": "w_0449", "dates": "w_0450", "daughter": "w_0451", "day": "w_0452", "days": "w_0453", "deadline": "w_0454", "deal": "w_0455", "deal-breaker": "w_0456", "deals": "w_0457", "debate": "w_0458", "debit": "w_0459", "debrief": "w_0460", "decent": "w_0461", "decision": "w_0462", "deck": "w_0463", "decommission": "w_0464", "decommissioning": "w_0465", "dedicated": "w_0466", "deductible": "w_0467", "deductible-limit": "w_0468", "deeper": "w_0469", "default": "w_0470", "defect": "w_0471", "defects": "w_0472", "defined": "w_0473", "definitions": "w_0474", "delays": "w_0475", "delegation": "w_0476", "deliver": "w_0477", "deliverable": "w_0478", "deliverables": "w_0479", "delivered": "w_0480", "deliveries": "w_0481", "delivery": "w_0482", "demand": "w_0483", "depending": "w_0484", "deploy": "w_0485", "deployment": "w_0486", "depot": "w_0487", "depreciation": "w_0488", "designed": "w_0489", "detail": "w_0490", "detailed": "w_0491", "development": "w_0492", "devops": "w_0493", "dialing": "w_0494", "did": "w_0495", "didn't": "w_0496", "difference": "w_0497", "different": "w_0498", "difficulty": "w_0499", "dig": "w_0500", "diligence": "w_0501", "dinner": "w_0502", "dinners": "w_0503", "direct": "w_0504", "direction": "w_0505", "directly": "w_0506", "disaster": "w_0507", "disaster-recovery": "w_0508", "disbursement": "w_0509", "discount": "w_0510", "discounted": "w_0511", "dispatch": "w_0512", "dispute": "w_0513", "disputes": "w_0514", "disqualified": "w_0515", "disqualify": "w_0516", "disruption": "w_0517", "do": "w_0518", "document": "w_0519", "does": "w_0520", "doesn't": "w_0521", "doing": "w_0522", "dollar": "w_0523", "dollars": "w_0524", "domestic": "w_0525", "don't": "w_0526", "done": "w_0527", "double": "w_0528", "double-taxation": "w_0529", "down": "w_0530", "downtime": "w_0531", "draft": "w_0532", "drag": "w_0533", "dragging": "w_0534", "dress": "w_0535", "dressed": "w_0536", "dressing": "w_0537", "drink": "w_0538", "drive": "w_0539", "drives": "w_0540", "driving": "w_0541", "drop": "w_0542", "drops": "w_0543", "dual-sourcing": "w_0544", "due": "w_0545", "due-diligence": "w_0546", "duplicate": "w_0547", "during": "w_0548", "e-auction": "w_0549", "each": "w_0550", "early": "w_0551", "earn": "w_0552", "earned": "w_0553", "ease": "w_0554", "easy": "w_0555", "eat": "w_0556", "ebitda": "w_0557", "economic": "w_0558", "effect": "w_0559", "efficiency": "w_0560", "effort": "w_0561", "eggs": "w_0562", "egress": "w_0563", "eighty": "w_0564", "elena": "w_0565", "else": "w_0566", "email": "w_0567", "embargo": "w_0568", "embargoed": "w_0569", "emotion": "w_0570", "employee": "w_0571", "empty": "w_0572", "encrypt": "w_0573", "encrypted": "w_0574", "encryption": "w_0575", "end": "w_0576", "endpoint": "w_0577", "engineer": "w_0578", "engineering": "w_0579", "engineers": "w_0580", "enough": "w_0581", "enterprise": "w_0582", "entire": "w_0583", "entities": "w_0584", "entity": "w_0585", "entry": "w_0586", "environmental": "w_0587", "equipment": "w_0588", "erode": "w_0589", "erp": "w_0590", "error": "w_0591", "errors": "w_0592", "escalate": "w_0593", "escalation": "w_0594", "escalation-clause": "w_0595", "escrow": "w_0596", "esg": "w_0597", "especially": "w_0598", "estimate": "w_0599", "etl": "w_0600", "eu": "w_0601", "europe": "w_0602", "european": "w_0603", "evaluation": "w_0604", "even": "w_0605", "evening": "w_0606", "ever": "w_0607", "every": "w_0608", "everybody": "w_0609", "everyone": "w_0610", "everything": "w_0611", "evidence": "w_0612", "exact": "w_0613", "exactly": "w_0614", "example": "w_0615", "exception": "w_0616", "exceptions": "w_0617", "exchange": "w_0618", "exchange-rate": "w_0619", "exclusivity": "w_0620", "excuse": "w_0621", "excuses": "w_0622", "executive": "w_0623", "exemption": "w_0624", "exercise": "w_0625", "exist": "w_0626", "exit": "w_0627", "exit-clause": "w_0628", "expect": "w_0629", "expensive": "w_0630", "experience": "w_0631", "expertise": "w_0632", "explain": "w_0633", "explaining": "w_0634", "exports": "w_0635", "exposure": "w_0636", "extended": "w_0637", "external": "w_0638", "extra": "w_0639", "eyes": "w_0640", "face": "w_0641", "faces": "w_0642", "facility": "w_0643", "factor": "w_0644", "factory": "w_0645", "facts": "w_0646", "fail": "w_0647", "failed": "w_0648", "failover": "w_0649", "fails": "w_0650", "fair": "w_0651", "familiar": "w_0652", "fan": "w_0653", "far": "w_0654", "fast": "w_0655", "fast-track": "w_0656", "faster": "w_0657", "favors": "w_0658", "fee": "w_0659", "feed": "w_0660", "feel": "w_0661", "feels": "w_0662", "fees": "w_0663", "fewer": "w_0664", "field": "w_0665", "fifteen": "w_0666", "fights": "w_0667", "file": "w_0668", "filed": "w_0669", "film": "w_0670", "final": "w_0671", "finally": "w_0672", "finance": "w_0673", "find": "w_0674", "finding": "w_0675", "fine": "w_0676", "fines": "w_0677", "finops": "w_0678", "fire": "w_0679", "firewall": "w_0680", "firm": "w_0681", "firmware": "w_0682", "first": "w_0683", "fiscal": "w_0684", "fit-out": "w_0685", "five": "w_0686", "fix": "w_0687", "fixed": "w_0688", "fixes": "w_0689", "fixing": "w_0690", "flag": "w_0691", "flagged": "w_0692", "flagging": "w_0693", "flat": "w_0694", "flexibility": "w_0695", "floor": "w_0696", "flow": "w_0697", "flown": "w_0698", "fluctuation": "w_0699", "fly": "w_0700", "flying": "w_0701", "foot": "w_0702", "for": "w_0703", "force": "w_0704", "force-majeure": "w_0705", "forecast": "w_0706", "forecasting": "w_0707", "forecasts": "w_0708", "forgot": "w_0709", "form": "w_0710", "formal": "w_0711", "formats": "w_0712", "former": "w_0713", "fortune": "w_0714", "forty": "w_0715", "forward": "w_0716", "found": "w_0717", "four": "w_0718", "framework": "w_0719", "free": "w_0720", "freight": "w_0721", "fresh": "w_0722", "friday": "w_0723", "friend": "w_0724", "from": "w_0725", "front": "w_0726", "fulfillment": "w_0727", "full": "w_0728", "fully": "w_0729", "function": "w_0730", "funds": "w_0731", "funny": "w_0732", "further": "w_0733", "future": "w_0734", "fx": "w_0735", "gain": "w_0736", "games": "w_0737", "gap": "w_0738", "garden": "w_0739", "gdpr": "w_0740", "general": "w_0741", "genuinely": "w_0742", "get": "w_0743", "gets": "w_0744", "getting": "w_0745", "gifts": "w_0746", "give": "w_0747", "given": "w_0748", "gives": "w_0749", "gl": "w_0750", "glad": "w_0751", "global": "w_0752", "globally": "w_0753", "go": "w_0754", "goals": "w_0755", "goes": "w_0756", "going": "w_0757", "gone": "w_0758", "good": "w_0759", "got": "w_0760", "governance": "w_0761", "governing": "w_0762", "governing-law": "w_0763", "gpu": "w_0764", "grab": "w_0765", "granted": "w_0766", "great": "w_0767", "gross-margin": "w_0768", "group": "w_0769", "growing": "w_0770", "grown-up": "w_0771", "growth": "w_0772", "gst": "w_0773", "guarantee": "w_0774", "guess": "w_0775", "guesswork": "w_0776", "guide": "w_0777", "ha": "w_0778", "habit": "w_0779", "had": "w_0780", "haggling": "w_0781", "half": "w_0782", "halfway": "w_0783", "hand": "w_0784", "handle": "w_0785", "handled": "w_0786", "handles": "w_0787", "handover": "w_0788", "hang": "w_0789", "happened": "w_0790", "happens": "w_0791", "happy": "w_0792", "hard": "w_0793", "hard-savings": "w_0794", "hardware": "w_0795", "harsh": "w_0796", "has": "w_0797", "hate": "w_0798", "hates": "w_0799", "haul": "w_0800", "have": "w_0801", "haven't": "w_0802", "he": "w_0803", "he's": "w_0804", "head": "w_0805", "headcount": "w_0806", "heading": "w_0807", "headline": "w_0808", "headlines": "w_0809", "heads": "w_0810", "heads-up": "w_0811", "hear": "w_0812", "heavy": "w_0813", "heavy-handed": "w_0814", "hedge": "w_0815", "hedged": "w_0816", "hedging": "w_0817", "held": "w_0818", "hello": "w_0819", "help": "w_0820", "helpdesk": "w_0821", "helps": "w_0822", "her": "w_0823", "here": "w_0824", "here's": "w_0825", "hesitate": "w_0826", "hi": "w_0827", "hidden": "w_0828", "hiding": "w_0829", "high": "w_0830", "high-grade": "w_0831", "higher": "w_0832", "hinge": "w_0833", "his": "w_0834", "hit": "w_0835", "hits": "w_0836", "hold": "w_0837", "holding": "w_0838", "holds": "w_0839", "holiday": "w_0840", "honestly": "w_0841", "horses": "w_0842", "host": "w_0843", "hostage": "w_0844", "hour": "w_0845", "hourly": "w_0846", "hours": "w_0847", "how": "w_0848", "hq": "w_0849", "hris": "w_0850", "hs": "w_0851", "hub": "w_0852", "huge": "w_0853", "hundred": "w_0854", "hurt": "w_0855", "hurting": "w_0856", "hurts": "w_0857", "hybrid": "w_0858", "hybrid-cloud": "w_0859", "hypervisor": "w_0860", "i": "w_0861", "i'd": "w_0862", "i'll": "w_0863", "i'm": "w_0864", "i've": "w_0865", "iaas": "w_0866", "id": "w_0867", "idea": "w_0868", "ideally": "w_0869", "idle": "w_0870", "if": "w_0871", "ii": "w_0872", "impact": "w_0873", "implementation": "w_0874", "import": "w_0875", "impressed": "w_0876", "improve": "w_0877", "improves": "w_0878", "in": "w_0879", "in-country": "w_0880", "in-house": "w_0881", "in-scope": "w_0882", "inch": "w_0883", "incident": "w_0884", "included": "w_0885", "includes": "w_0886", "including": "w_0887", "inconsistent": "w_0888", "incorrect": "w_0889", "increase": "w_0890", "increases": "w_0891", "incumbent": "w_0892", "indemnification": "w_0893", "indemnify": "w_0894", "indemnity": "w_0895", "independent": "w_0896", "indexation": "w_0897", "indirect": "w_0898", "industry": "w_0899", "inference": "w_0900", "inflation": "w_0901", "information": "w_0902", "infrastructure": "w_0903", "infringement": "w_0904", "ingress": "w_0905", "input": "w_0906", "inside": "w_0907", "insolvency": "w_0908", "insourcing": "w_0909", "inspection": "w_0910", "installment": "w_0911", "installments": "w_0912", "instance": "w_0913", "instead": "w_0914", "insurance": "w_0915", "insurer": "w_0916", "intact": "w_0917", "integrate": "w_0918", "integration": "w_0919", "integrations": "w_0920", "integrity": "w_0921", "intense": "w_0922", "intercompany": "w_0923", "interest": "w_0924", "interesting": "w_0925", "internal": "w_0926", "international": "w_0927", "interoperability": "w_0928", "into": "w_0929", "invent": "w_0930", "inventory": "w_0931", "investigation": "w_0932", "investment": "w_0933", "invite": "w_0934", "invoice": "w_0935", "invoiced": "w_0936", "invoices": "w_0937", "invoicing": "w_0938", "involved": "w_0939", "ip": "w_0940", "irr": "w_0941", "is": "w_0942", "island": "w_0943", "isn't": "w_0944", "iso": "w_0945", "iso27001": "w_0946", "isolated": "w_0947", "issue": "w_0948", "issues": "w_0949", "it": "w_0950", "it's": "w_0951", "itam": "w_0952", "item": "w_0953", "itemised": "w_0954", "itemized": "w_0955", "items": "w_0956", "its": "w_0957", "itself": "w_0958", "itsm": "w_0959", "japanese": "w_0960", "jobs": "w_0961", "joiners": "w_0962", "joining": "w_0963", "joins": "w_0964", "joke": "w_0965", "jump": "w_0966", "jumped": "w_0967", "jumping": "w_0968", "junior": "w_0969", "jurisdiction": "w_0970", "just": "w_0971", "keen": "w_0972", "keep": "w_0973", "keeps": "w_0974", "kenji": "w_0975", "kept": "w_0976", "key": "w_0977", "kick": "w_0978", "kickback": "w_0979", "kickbacks": "w_0980", "kid": "w_0981", "kill": "w_0982", "killing": "w_0983", "kind": "w_0984", "kit": "w_0985", "knock-on": "w_0986", "knocking": "w_0987", "know": "w_0988", "known": "w_0989", "knows": "w_0990", "kpi": "w_0991", "kubernetes": "w_0992", "l": "w_0993", "lab": "w_0994", "labor": "w_0995", "labour": "w_0996", "labs": "w_0997", "lag": "w_0998", "laid": "w_0999", "landed": "w_1000", "laptops": "w_1001", "last": "w_1002", "late": "w_1003", "latency": "w_1004", "later": "w_1005", "latest": "w_1006", "laughed": "w_1007", "law": "w_1008", "layer": "w_1009", "lead": "w_1010", "lead-time": "w_1011", "leadership": "w_1012", "leak": "w_1013", "leaking": "w_1014", "leaks": "w_1015", "learned": "w_1016", "lease": "w_1017", "leasing": "w_1018", "least": "w_1019", "leave": "w_1020", "leavers": "w_1021", "leaves": "w_1022", "leaving": "w_1023", "ledger": "w_1024", "left": "w_1025", "legacy": "w_1026", "legal": "w_1027", "less": "w_1028", "let": "w_1029", "let's": "w_1030", "letting": "w_1031", "level": "w_1032", "lever": "w_1033", "leverage": "w_1034", "liability": "w_1035", "licence": "w_1036", "licences": "w_1037", "license": "w_1038", "licenses": "w_1039", "licensing": "w_1040", "like": "w_1041", "likely": "w_1042", "limit": "w_1043", "line": "w_1044", "lined": "w_1045", "lines": "w_1046", "liquidity": "w_1047", "list": "w_1048", "listed": "w_1049", "little": "w_1050", "live": "w_1051", "load": "w_1052", "local": "w_1053", "lock": "w_1054", "lock-in": "w_1055", "lock-ins": "w_1056", "locked": "w_1057", "logged": "w_1058", "logistics": "w_1059", "logs": "w_1060", "london": "w_1061", "long": "w_1062", "long-term": "w_1063", "look": "w_1064", "looked": "w_1065", "looking": "w_1066", "looks": "w_1067", "lose": "w_1068", "losing": "w_1069", "losses": "w_1070", "lot": "w_1071", "lounge": "w_1072", "love": "w_1073", "lovely": "w_1074", "loving": "w_1075", "low": "w_1076", "lower": "w_1077", "lunch": "w_1078", "lying": "w_1079", "made": "w_1080", "main": "w_1081", "maintaining": "w_1082", "maintenance": "w_1083", "majeure": "w_1084", "major": "w_1085", "make": "w_1086", "makes": "w_1087", "making": "w_1088", "man-day": "w_1089", "man-days": "w_1090", "management": "w_1091", "mandate": "w_1092", "manual": "w_1093", "many": "w_1094", "map": "w_1095", "mapped": "w_1096", "marcus": "w_1097", "margin": "w_1098", "margins": "w_1099", "market": "w_1100", "markup": "w_1101", "markups": "w_1102", "marriage": "w_1103", "master": "w_1104", "match": "w_1105", "material": "w_1106", "matter": "w_1107", "maybe": "w_1108", "maze": "w_1109", "me": "w_1110", "mean": "w_1111", "means": "w_1112", "meant": "w_1113", "measurable": "w_1114", "meet": "w_1115", "meeting": "w_1116", "mentioned": "w_1117", "mes": "w_1118", "messenger": "w_1119", "metric": "w_1120", "mfa": "w_1121", "microservices": "w_1122", "middleware": "w_1123", "migrate": "w_1124", "migration": "w_1125", "mile": "w_1126", "milestone": "w_1127", "milestone-payment": "w_1128", "milestones": "w_1129", "milk": "w_1130", "mill": "w_1131", "mind": "w_1132", "minor": "w_1133", "minute": "w_1134", "minutes": "w_1135", "miss": "w_1136", "missed": "w_1137", "missing": "w_1138", "mistake": "w_1139", "mitigate": "w_1140", "mitigation": "w_1141", "mobile": "w_1142", "model": "w_1143", "models": "w_1144", "modernization": "w_1145", "modernized": "w_1146", "module": "w_1147", "moment": "w_1148", "momentum": "w_1149", "monday": "w_1150", "money": "w_1151", "monitoring": "w_1152", "monopoly": "w_1153", "month": "w_1154", "monthly": "w_1155", "months": "w_1156", "more": "w_1157", "morning": "w_1158", "most": "w_1159", "move": "w_1160", "moved": "w_1161", "moves": "w_1162", "moving": "w_1163", "msa": "w_1164", "much": "w_1165", "multi-cloud": "w_1166", "multi-year": "w_1167", "mum": "w_1168", "mutual": "w_1169", "my": "w_1170", "myself": "w_1171", "nailed": "w_1172", "name": "w_1173", "named": "w_1174", "nda": "w_1175", "nearly": "w_1176", "neat": "w_1177", "need": "w_1178", "needs": "w_1179", "negotiable": "w_1180", "negotiate": "w_1181", "negotiation": "w_1182", "neighboring": "w_1183", "neither": "w_1184", "net": "w_1185", "net-30": "w_1186", "net-60": "w_1187", "network": "w_1188", "never": "w_1189", "new": "w_1190", "news": "w_1191", "next": "w_1192", "nice": "w_1193", "nice-looking": "w_1194", "nickel-and-dime": "w_1195", "night": "w_1196", "nine": "w_1197", "ninety": "w_1198", "ninety-day": "w_1199", "no": "w_1200", "nobody": "w_1201", "node": "w_1202", "nodes": "w_1203", "non-core": "w_1204", "non-negotiable": "w_1205", "non-starter": "w_1206", "none": "w_1207", "noon": "w_1208", "nor": "w_1209", "normal": "w_1210", "northern": "w_1211", "not": "w_1212", "note": "w_1213", "noted": "w_1214", "nothing": "w_1215", "notice": "w_1216", "noticing": "w_1217", "notification": "w_1218", "now": "w_1219", "npv": "w_1220", "number": "w_1221", "numbers": "w_1222", "occasion": "w_1223", "of": "w_1224", "off": "w_1225", "offboarding": "w_1226", "offence": "w_1227", "offer": "w_1228", "offered": "w_1229", "offering": "w_1230", "office": "w_1231", "offices": "w_1232", "offshore": "w_1233", "okay": "w_1234", "old": "w_1235", "on": "w_1236", "on-demand": "w_1237", "on-premise": "w_1238", "onboarding": "w_1239", "once": "w_1240", "one": "w_1241", "one-off": "w_1242", "only": "w_1243", "onshore": "w_1244", "open": "w_1245", "open-book": "w_1246", "open-ended": "w_1247", "opening": "w_1248", "opex": "w_1249", "option": "w_1250", "options": "w_1251", "or": "w_1252", "orchestration": "w_1253", "order": "w_1254", "ordering": "w_1255", "orders": "w_1256", "ordinary": "w_1257", "organization": "w_1258", "other": "w_1259", "otherwise": "w_1260", "our": "w_1261", "ourselves": "w_1262", "out": "w_1263", "out-of-the-box": "w_1264", "outage": "w_1265", "outages": "w_1266", "outlay": "w_1267", "outright": "w_1268", "outsource": "w_1269", "outsourcing": "w_1270", "over": "w_1271", "overall": "w_1272", "overhead": "w_1273", "override": "w_1274", "overseas": "w_1275", "own": "w_1276", "owner": "w_1277", "ownership": "w_1278", "owning": "w_1279", "p": "w_1280", "p&l": "w_1281", "paas": "w_1282", "pack": "w_1283", "package": "w_1284", "packed": "w_1285", "padded": "w_1286", "padding": "w_1287", "page": "w_1288", "paid": "w_1289", "panics": "w_1290", "paper": "w_1291", "papers": "w_1292", "paperwork": "w_1293", "parallel": "w_1294", "park": "w_1295", "parking": "w_1296", "part": "w_1297", "partner": "w_1298", "partnership": "w_1299", "parts": "w_1300", "party": "w_1301", "pass": "w_1302", "passed": "w_1303", "passing": "w_1304", "past": "w_1305", "patch": "w_1306", "patching": "w_1307", "patchy": "w_1308", "patent": "w_1309", "path": "w_1310", "patient": "w_1311", "pay": "w_1312", "payable": "w_1313", "payables": "w_1314", "paying": "w_1315", "payment": "w_1316", "payments": "w_1317", "pays": "w_1318", "peak": "w_1319", "peers": "w_1320", "penalties": "w_1321", "penalty": "w_1322", "pencil": "w_1323", "penetration": "w_1324", "penetration-test": "w_1325", "people": "w_1326", "percent": "w_1327", "perfect": "w_1328", "performance": "w_1329", "period": "w_1330", "peripheral": "w_1331", "perpetual": "w_1332", "person": "w_1333", "personal": "w_1334", "personally": "w_1335", "pharmaceutical": "w_1336", "phase": "w_1337", "pick": "w_1338", "picked": "w_1339", "picture": "w_1340", "pile": "w_1341", "pipeline": "w_1342", "pipeline-data": "w_1343", "pitch": "w_1344", "place": "w_1345", "plain": "w_1346", "plan": "w_1347", "planned": "w_1348", "plans": "w_1349", "platform": "w_1350", "play": "w_1351", "playbook": "w_1352", "playing": "w_1353", "plays": "w_1354", "please": "w_1355", "pleasure": "w_1356", "plenty": "w_1357", "plm": "w_1358", "plug": "w_1359", "plugin": "w_1360", "plus": "w_1361", "po": "w_1362", "point": "w_1363", "policy": "w_1364", "politics": "w_1365", "port": "w_1366", "portability": "w_1367", "position": "w_1368", "positive": "w_1369", "possibility": "w_1370", "potential": "w_1371", "pound": "w_1372", "power": "w_1373", "predictable": "w_1374", "premium": "w_1375", "prepayment": "w_1376", "prepayments": "w_1377", "prequalification": "w_1378", "president": "w_1379", "pressure": "w_1380", "pretty": "w_1381", "prevention": "w_1382", "price": "w_1383", "priced": "w_1384", "prices": "w_1385", "pricing": "w_1386", "print": "w_1387", "priorities": "w_1388", "priya": "w_1389", "probably": "w_1390", "problem": "w_1391", "procedure": "w_1392", "process": "w_1393", "procurement": "w_1394", "procurement-savings": "w_1395", "production": "w_1396", "program": "w_1397", "project": "w_1398", "promise": "w_1399", "promises": "w_1400", "prompt": "w_1401", "proper": "w_1402", "properly": "w_1403", "proportion": "w_1404", "proposal": "w_1405", "propose": "w_1406", "protect": "w_1407", "protected": "w_1408", "protection": "w_1409", "protects": "w_1410", "protocol": "w_1411", "proven": "w_1412", "provider": "w_1413", "providers": "w_1414", "provision": "w_1415", "provision-cloud": "w_1416", "provisioning": "w_1417", "pull": "w_1418", "punchout": "w_1419", "purchase": "w_1420", "push": "w_1421", "pushed": "w_1422", "put": "w_1423", "putting": "w_1424", "q": "w_1425", "qbr": "w_1426", "qualification": "w_1427", "qualified": "w_1428", "qualify": "w_1429", "quality": "w_1430", "quarter": "w_1431", "quarterly": "w_1432", "question": "w_1433", "questions": "w_1434", "queue": "w_1435", "quick": "w_1436", "quiet": "w_1437", "quota": "w_1438", "quotation": "w_1439", "quote": "w_1440", "quoted": "w_1441", "quotes": "w_1442", "racks": "w_1443", "rain": "w_1444", "raise": "w_1445", "raised": "w_1446", "ran": "w_1447", "range": "w_1448", "ranking": "w_1449", "rate": "w_1450", "rate-card": "w_1451", "rates": "w_1452", "rather": "w_1453", "rationalization": "w_1454", "re-tender": "w_1455", "reach": "w_1456", "read": "w_1457", "ready": "w_1458", "real": "w_1459", "realistic": "w_1460", "realize": "w_1461", "really": "w_1462", "reason": "w_1463", "reasonable": "w_1464", "rebate": "w_1465", "recall": "w_1466", "recap": "w_1467", "receipt": "w_1468", "receivable": "w_1469", "receivables": "w_1470", "recently": "w_1471", "recharge": "w_1472", "recommend": "w_1473", "recommendation": "w_1474", "recommending": "w_1475", "reconcile": "w_1476", "reconciled": "w_1477", "reconciliation": "w_1478", "record": "w_1479", "records": "w_1480", "recoverable": "w_1481", "recovery": "w_1482", "red": "w_1483", "reduction": "w_1484", "redundancy": "w_1485", "reflects": "w_1486", "refreshingly": "w_1487", "regime": "w_1488", "region": "w_1489", "regional": "w_1490", "regions": "w_1491", "registered": "w_1492", "regulations": "w_1493", "regulators": "w_1494", "regulatory": "w_1495", "reimburse": "w_1496", "reimbursement": "w_1497", "reissue": "w_1498", "rejection": "w_1499", "related": "w_1500", "relax": "w_1501", "release": "w_1502", "released": "w_1503", "reliability": "w_1504", "reliable": "w_1505", "relief": "w_1506", "remediation": "w_1507", "remedies": "w_1508", "remedy": "w_1509", "remittance": "w_1510", "remove": "w_1511", "renewal": "w_1512", "renewals": "w_1513", "repatriation": "w_1514", "replace": "w_1515", "replacing": "w_1516", "report": "w_1517", "reported": "w_1518", "repository": "w_1519", "request": "w_1520", "requests": "w_1521", "requirement": "w_1522", "requirements": "w_1523", "requires": "w_1524", "requisition": "w_1525", "resell": "w_1526", "reservation": "w_1527", "reservations": "w_1528", "reserve": "w_1529", "residency": "w_1530", "resilience": "w_1531", "respect": "w_1532", "response": "w_1533", "responsibility": "w_1534", "rest": "w_1535", "result": "w_1536", "retainer": "w_1537", "retire": "w_1538", "return": "w_1539", "reverse": "w_1540", "reverse-auction": "w_1541", "review": "w_1542", "reviewing": "w_1543", "reviews": "w_1544", "revised": "w_1545", "rfi": "w_1546", "rfp": "w_1547", "rfq": "w_1548", "rigging": "w_1549", "right": "w_1550", "rights": "w_1551", "risk": "w_1552", "risks": "w_1553", "roadmap": "w_1554", "rock": "w_1555", "roi": "w_1556", "role": "w_1557", "roll": "w_1558", "rolling": "w_1559", "rollout": "w_1560", "room": "w_1561", "root": "w_1562", "root-cause": "w_1563", "roughly": "w_1564", "round": "w_1565", "route": "w_1566", "royalty": "w_1567", "rpo": "w_1568", "rto": "w_1569", "rule": "w_1570", "rules": "w_1571", "rumor": "w_1572", "run": "w_1573", "run-rate": "w_1574", "running": "w_1575", "runs": "w_1576", "rush": "w_1577", "saas": "w_1578", "safe": "w_1579", "safety": "w_1580", "said": "w_1581", "sales": "w_1582", "same": "w_1583", "sample": "w_1584", "sampling": "w_1585", "sanction": "w_1586", "sanctioned": "w_1587", "sandbox": "w_1588", "sarah": "w_1589", "save": "w_1590", "saved": "w_1591", "saving": "w_1592", "savings": "w_1593", "saw": "w_1594", "say": "w_1595", "says": "w_1596", "scalability": "w_1597", "scalable": "w_1598", "schedule": "w_1599", "scope": "w_1600", "score": "w_1601", "scorecard": "w_1602", "scores": "w_1603", "scoring": "w_1604", "screen": "w_1605", "scrutiny": "w_1606", "sdk": "w_1607", "season": "w_1608", "seat": "w_1609", "seated": "w_1610", "seats": "w_1611", "second": "w_1612", "section": "w_1613", "security": "w_1614", "see": "w_1615", "seeing": "w_1616", "seeking": "w_1617", "seen": "w_1618", "segmentation": "w_1619", "send": "w_1620", "sending": "w_1621", "sense": "w_1622", "sent": "w_1623", "separate": "w_1624", "series": "w_1625", "serious": "w_1626", "seriously": "w_1627", "server": "w_1628", "servers": "w_1629", "service": "w_1630", "services": "w_1631", "set": "w_1632", "setting": "w_1633", "settled": "w_1634", "settlement": "w_1635", "settling": "w_1636", "setup": "w_1637", "sev": "w_1638", "seven": "w_1639", "seventy": "w_1640", "several": "w_1641", "shall": "w_1642", "share": "w_1643", "shared": "w_1644", "sharpen": "w_1645", "she": "w_1646", "she's": "w_1647", "sheet": "w_1648", "shell": "w_1649", "shine": "w_1650", "shipment": "w_1651", "shipments": "w_1652", "shipping": "w_1653", "shock": "w_1654", "shoes": "w_1655", "shoot": "w_1656", "shop": "w_1657", "short": "w_1658", "shorter": "w_1659", "shortlist": "w_1660", "shortlisting": "w_1661", "shortly": "w_1662", "should": "w_1663", "should-cost": "w_1664", "show": "w_1665", "showing": "w_1666", "showroom": "w_1667", "shows": "w_1668", "shuttle": "w_1669", "side": "w_1670", "sides": "w_1671", "sign": "w_1672", "sign-off": "w_1673", "signature": "w_1674", "signed": "w_1675", "significantly": "w_1676", "signing": "w_1677", "signs": "w_1678", "silent": "w_1679", "simple": "w_1680", "since": "w_1681", "singapore": "w_1682", "single": "w_1683", "single-source": "w_1684", "sinking": "w_1685", "sister": "w_1686", "sit": "w_1687", "site": "w_1688", "sites": "w_1689", "sits": "w_1690", "size": "w_1691", "sizeable": "w_1692", "skip": "w_1693", "sla": "w_1694", "sleep": "w_1695", "slide": "w_1696", "slides": "w_1697", "slightly": "w_1698", "slip": "w_1699", "slipped": "w_1700", "slow": "w_1701", "small": "w_1702", "smart": "w_1703", "smile": "w_1704", "smoke": "w_1705", "smooth": "w_1706", "smoothly": "w_1707", "so": "w_1708", "soc": "w_1709", "soc2": "w_1710", "soft": "w_1711", "soft-savings": "w_1712", "software": "w_1713", "sole-source": "w_1714", "solid": "w_1715", "solve": "w_1716", "solvency": "w_1717", "some": "w_1718", "someone": "w_1719", "something": "w_1720", "somewhere": "w_1721", "son": "w_1722", "soon": "w_1723", "sorry": "w_1724", "sounds": "w_1725", "sourcing": "w_1726", "south": "w_1727", "sovereignty": "w_1728", "sow": "w_1729", "spare": "w_1730", "speak": "w_1731", "speaker": "w_1732", "speaking": "w_1733", "speaks": "w_1734", "spec": "w_1735", "specialist": "w_1736", "specific": "w_1737", "specification": "w_1738", "specs": "w_1739", "speed": "w_1740", "spell": "w_1741", "spelled": "w_1742", "spend": "w_1743", "spike": "w_1744", "spikes": "w_1745", "spiking": "w_1746", "spilled": "w_1747", "split": "w_1748", "sports": "w_1749", "spot": "w_1750", "spring": "w_1751", "sprint": "w_1752", "squeeze": "w_1753", "srm": "w_1754", "sso": "w_1755", "stacks": "w_1756", "staging": "w_1757", "stakeholder": "w_1758", "stakeholders": "w_1759", "stall": "w_1760", "stalling": "w_1761", "stalls": "w_1762", "stand": "w_1763", "standard": "w_1764", "standardization": "w_1765", "standards": "w_1766", "standpoint": "w_1767", "stands": "w_1768", "start": "w_1769", "starting": "w_1770", "starts": "w_1771", "statement": "w_1772", "statutory": "w_1773", "stay": "w_1774", "staying": "w_1775", "steady": "w_1776", "steep": "w_1777", "step": "w_1778", "steps": "w_1779", "stick": "w_1780", "sticker": "w_1781", "still": "w_1782", "stock": "w_1783", "stockout": "w_1784", "stone": "w_1785", "stop": "w_1786", "storage": "w_1787", "storm": "w_1788", "straight": "w_1789", "strategy": "w_1790", "stretched": "w_1791", "strict": "w_1792", "string": "w_1793", "strong": "w_1794", "stronger": "w_1795", "structure": "w_1796", "stuck": "w_1797", "subcontract": "w_1798", "subcontractor": "w_1799", "submission": "w_1800", "subscription": "w_1801", "subscriptions": "w_1802", "subsidiary": "w_1803", "such": "w_1804", "sudden": "w_1805", "suggest": "w_1806", "summary": "w_1807", "summer": "w_1808", "summit": "w_1809", "supplied": "w_1810", "supplier": "w_1811", "suppliers": "w_1812", "supply": "w_1813", "support": "w_1814", "sure": "w_1815", "surprise": "w_1816", "survey": "w_1817", "sustainability": "w_1818", "swamp": "w_1819", "swings": "w_1820", "switch": "w_1821", "switching": "w_1822", "switching-cost": "w_1823", "switchover": "w_1824", "swung": "w_1825", "system": "w_1826", "systems": "w_1827", "table": "w_1828", "take": "w_1829", "taken": "w_1830", "takes": "w_1831", "taking": "w_1832", "talk": "w_1833", "talking": "w_1834", "tape": "w_1835", "target": "w_1836", "targets": "w_1837", "tariff": "w_1838", "tariffs": "w_1839", "tax": "w_1840", "tax-deductible": "w_1841", "taxation": "w_1842", "tco": "w_1843", "tea": "w_1844", "team": "w_1845", "teams": "w_1846", "tear": "w_1847", "tech": "w_1848", "technical": "w_1849", "technically": "w_1850", "telemetry": "w_1851", "tell": "w_1852", "telling": "w_1853", "ten": "w_1854", "tend": "w_1855", "tender": "w_1856", "term": "w_1857", "termination": "w_1858", "terms": "w_1859", "test": "w_1860", "tested": "w_1861", "tests": "w_1862", "than": "w_1863", "thank": "w_1864", "thanks": "w_1865", "that": "w_1866", "that's": "w_1867", "the": "w_1868", "their": "w_1869", "theirs": "w_1870", "them": "w_1871", "themselves": "w_1872", "then": "w_1873", "theory": "w_1874", "there": "w_1875", "there's": "w_1876", "these": "w_1877", "they": "w_1878", "they'll": "w_1879", "they're": "w_1880", "they've": "w_1881", "thin": "w_1882", "thing": "w_1883", "things": "w_1884", "think": "w_1885", "third": "w_1886", "thirty": "w_1887", "this": "w_1888", "those": "w_1889", "though": "w_1890", "thought": "w_1891", "threat": "w_1892", "threatening": "w_1893", "three": "w_1894", "three-way": "w_1895", "threshold": "w_1896", "throttling": "w_1897", "through": "w_1898", "throughput": "w_1899", "thrown": "w_1900", "ticketing": "w_1901", "tickets": "w_1902", "tidy": "w_1903", "tie": "w_1904", "tied": "w_1905", "tier": "w_1906", "tier-storage": "w_1907", "tiered": "w_1908", "tiering": "w_1909", "tiers": "w_1910", "ties": "w_1911", "tight": "w_1912", "tightened": "w_1913", "time": "w_1914", "times": "w_1915", "timing": "w_1916", "tip": "w_1917", "tiptoeing": "w_1918", "to": "w_1919", "today": "w_1920", "together": "w_1921", "token": "w_1922", "tolerance": "w_1923", "tomorrow": "w_1924", "tonight": "w_1925", "too": "w_1926", "took": "w_1927", "tools": "w_1928", "top": "w_1929", "touch": "w_1930", "tough": "w_1931", "trace": "w_1932", "traceability": "w_1933", "track": "w_1934", "tracked": "w_1935", "trademark": "w_1936", "traffic": "w_1937", "trail": "w_1938", "train": "w_1939", "trained": "w_1940", "training": "w_1941", "transfer": "w_1942", "transfer-pricing": "w_1943", "transit": "w_1944", "transition": "w_1945", "transparent": "w_1946", "trap": "w_1947", "traps": "w_1948", "travel": "w_1949", "travels": "w_1950", "treasury": "w_1951", "treat": "w_1952", "treating": "w_1953", "treaty": "w_1954", "tricky": "w_1955", "tried": "w_1956", "tries": "w_1957", "true": "w_1958", "true-up": "w_1959", "trust": "w_1960", "try": "w_1961", "trying": "w_1962", "turn": "w_1963", "turnkey": "w_1964", "turnover": "w_1965", "turns": "w_1966", "twelve": "w_1967", "twelve-month": "w_1968", "twenty": "w_1969", "twice": "w_1970", "two": "w_1971", "type": "w_1972", "unbelievable": "w_1973", "unbundling": "w_1974", "uncapped": "w_1975", "under": "w_1976", "undermine": "w_1977", "understand": "w_1978", "understood": "w_1979", "underwrite": "w_1980", "unhedged": "w_1981", "unit": "w_1982", "units": "w_1983", "unless": "w_1984", "until": "w_1985", "unused": "w_1986", "up": "w_1987", "update": "w_1988", "updated": "w_1989", "upfront": "w_1990", "upgrade": "w_1991", "uplift": "w_1992", "uptime": "w_1993", "urgent": "w_1994", "us": "w_1995", "usage": "w_1996", "usd": "w_1997", "use": "w_1998", "used": "w_1999", "user-seat": "w_2000", "users": "w_2001", "usually": "w_2002", "utilization": "w_2003", "vague": "w_2004", "valuation": "w_2005", "value": "w_2006", "variance": "w_2007", "vat": "w_2008", "vendor": "w_2009", "vendor-lock": "w_2010", "vendors": "w_2011", "verify": "w_2012", "version": "w_2013", "very": "w_2014", "vetting": "w_2015", "via": "w_2016", "video": "w_2017", "virtualization": "w_2018", "volatile": "w_2019", "volatility": "w_2020", "volume": "w_2021", "volume-discount": "w_2022", "voucher": "w_2023", "vulnerability": "w_2024", "wait": "w_2025", "waiting": "w_2026", "waive": "w_2027", "waiver": "w_2028", "walk": "w_2029", "walkthrough": "w_2030", "want": "w_2031", "wants": "w_2032", "warehouse": "w_2033", "warehouse-data": "w_2034", "warranty": "w_2035", "was": "w_2036", "watch": "w_2037", "watching": "w_2038", "water": "w_2039", "way": "w_2040", "we": "w_2041", "we'd": "w_2042", "we'll": "w_2043", "we're": "w_2044", "we've": "w_2045", "webhook": "w_2046", "week": "w_2047", "weekend": "w_2048", "weekly": "w_2049", "weighting": "w_2050", "welcome": "w_2051", "well": "w_2052", "went": "w_2053", "were": "w_2054", "west": "w_2055", "what": "w_2056", "what's": "w_2057", "whatever": "w_2058", "when": "w_2059", "where": "w_2060", "which": "w_2061", "whichever": "w_2062", "while": "w_2063", "whistleblower": "w_2064", "whistles": "w_2065", "who": "w_2066", "whoa": "w_2067", "whole": "w_2068", "why": "w_2069", "wife": "w_2070", "will": "w_2071", "win": "w_2072", "win-win": "w_2073", "window": "w_2074", "windows": "w_2075", "wins": "w_2076", "wipe": "w_2077", "wiped": "w_2078", "wipes": "w_2079", "wire": "w_2080", "wire-transfer": "w_2081", "wise": "w_2082", "with": "w_2083", "withholding": "w_2084", "within": "w_2085", "without": "w_2086", "won": "w_2087", "won't": "w_2088", "word": "w_2089", "words": "w_2090", "work": "w_2091", "worked": "w_2092", "working": "w_2093", "working-capital": "w_2094", "workloads": "w_2095", "works": "w_2096", "workstation": "w_2097", "workstations": "w_2098", "worry": "w_2099", "worse": "w_2100", "worst": "w_2101", "worth": "w_2102", "would": "w_2103", "wouldn't": "w_2104", "wrapped": "w_2105", "write-off": "w_2106", "writing": "w_2107", "written": "w_2108", "wrong": "w_2109", "yeah": "w_2110", "year": "w_2111", "year-end": "w_2112", "years": "w_2113", "yes": "w_2114", "yesterday": "w_2115", "yet": "w_2116", "you": "w_2117", "you'd": "w_2118", "you'll": "w_2119", "you're": "w_2120", "you've": "w_2121", "your": "w_2122", "yours": "w_2123", "yourself": "w_2124", "zero": "w_2125", "zero-trust": "w_2126", "zones": "w_2127", "a band-aid": "w_2128", "a cap on": "w_2129", "a cap on freight": "w_2130", "a cheap sticker price": "w_2131", "a clean audit trail": "w_2132", "a clear audit right": "w_2133", "a concession on payment terms": "w_2134", "a deal that works for both sides": "w_2135", "a fee grab": "w_2136", "a hard cap on": "w_2137", "a hard cap on prepayments": "w_2138", "a hard no": "w_2139", "a knock-on effect": "w_2140", "a last-resort remedy": "w_2141", "a level playing field": "w_2142", "a live tender": "w_2143", "a lower unit price hides a much higher three-year tco.": "w_2144", "a minor blip": "w_2145", "a named contact": "w_2146", "a non-starter": "w_2147", "a paper trail": "w_2148", "a po raised": "w_2149", "a quarterly true-up": "w_2150", "a quick rfq is not enough. we must issue a full rfp.": "w_2151", "a quick walkthrough of": "w_2152", "a step in the right direction": "w_2153", "a string of": "w_2154", "a string of reimbursement disputes": "w_2155", "a strong track record": "w_2156", "a team our size": "w_2157", "a timing issue, not a cost": "w_2158", "absorb something as a write-off": "w_2159", "absorb this as a write-off": "w_2160", "actually hits the p&l": "w_2161", "add currency risk on top": "w_2162", "add up to": "w_2163", "adds up to": "w_2164", "all over me": "w_2165", "all over the place": "w_2166", "allocate ... to ...": "w_2167", "allocate every fee to the business units": "w_2168", "already in place": "w_2169", "an artificial deadline": "w_2170", "an escalation clause": "w_2171", "an exemption we qualify for": "w_2172", "an offboarding plan": "w_2173", "and it gets worse.": "w_2174", "announce the award": "w_2175", "any work outside the signed scope requires a formal written change order.": "w_2176", "are you aware that": "w_2177", "artificial deadline": "w_2178", "as for next steps": "w_2179", "as i recall": "w_2180", "as long as": "w_2181", "at rest and in transit": "w_2182", "at short notice": "w_2183", "audit right": "w_2184", "audit rights": "w_2185", "audit trail": "w_2186", "audit-rights clauses": "w_2187", "award any business": "w_2188", "award business": "w_2189", "back this": "w_2190", "backed by escrow or collateral": "w_2191", "background ip": "w_2192", "be all about": "w_2193", "be all on us": "w_2194", "be all over someone": "w_2195", "be backed by": "w_2196", "be close to insolvency": "w_2197", "be comfortable on": "w_2198", "be comfortable on compliance": "w_2199", "be comfortable with": "w_2200", "be known for": "w_2201", "be looking at": "w_2202", "be on you": "w_2203", "be past": "w_2204", "be standard for": "w_2205", "be straight with": "w_2206", "be straight with someone": "w_2207", "be straight with us": "w_2208", "be stretched": "w_2209", "been wiped out": "w_2210", "before i recommend we sign": "w_2211", "being straight with": "w_2212", "bells and whistles": "w_2213", "belong in the contract": "w_2214", "benchmark against": "w_2215", "better yet": "w_2216", "bid rigging": "w_2217", "bill shock": "w_2218", "bill someone twice": "w_2219", "billed us twice": "w_2220", "blackout period": "w_2221", "blended labor rate": "w_2222", "blow ... out of proportion": "w_2223", "blow past": "w_2224", "blow up": "w_2225", "blown out of proportion": "w_2226", "blown way past": "w_2227", "blows up": "w_2228", "book the accrual": "w_2229", "books the accrual": "w_2230", "bottom line": "w_2231", "bottom line:": "w_2232", "bread-and-butter work": "w_2233", "break down": "w_2234", "break down where the extra cost comes from": "w_2235", "bridge the gap": "w_2236", "bring ... down": "w_2237", "bring in": "w_2238", "bring in an external lab": "w_2239", "bring sarah in on the settlement terms": "w_2240", "bring sb in on": "w_2241", "bring something straight to someone": "w_2242", "bring tco down": "w_2243", "bring the overhead down": "w_2244", "bring the unit rates down": "w_2245", "bringing a challenger vendor into the shortlist restores our negotiating leverage.": "w_2246", "bringing this straight to me": "w_2247", "brings tco down": "w_2248", "broad enough to": "w_2249", "broadly fair": "w_2250", "brought in": "w_2251", "brought our tco down": "w_2252", "budget around": "w_2253", "budget around that": "w_2254", "build ... into": "w_2255", "build in": "w_2256", "build pipeline": "w_2257", "build x into y": "w_2258", "built a tight exit clause into": "w_2259", "built a volume rebate into": "w_2260", "built in": "w_2261", "buries an auto-renewal clause": "w_2262", "bury a clause": "w_2263", "business case": "w_2264", "buy on contract": "w_2265", "buy outright": "w_2266", "buy perpetual licenses outright": "w_2267", "buying on contract": "w_2268", "by end of day": "w_2269", "by working day three": "w_2270", "cap ... at": "w_2271", "cap renewal increases at three percent": "w_2272", "cap your margin": "w_2273", "capped at": "w_2274", "capped at three percent": "w_2275", "carry a backlog": "w_2276", "carrying any backlog": "w_2277", "carve out of the liability cap": "w_2278", "carved out of the liability cap": "w_2279", "cash flow": "w_2280", "change request": "w_2281", "charge a premium": "w_2282", "chase sb": "w_2283", "chase someone for payment": "w_2284", "chase us for payment": "w_2285", "check ... against": "w_2286", "check every invoice against active users": "w_2287", "claim breakdown": "w_2288", "clarify whether this quote includes vat and cross-border withholding tax.": "w_2289", "classic trap": "w_2290", "clear a target": "w_2291", "clear due diligence": "w_2292", "clear our due diligence": "w_2293", "clears our savings target": "w_2294", "close a blind spot": "w_2295", "close out": "w_2296", "close out the checks": "w_2297", "close out this dispute": "w_2298", "close this out": "w_2299", "closes every blind spot": "w_2300", "code of conduct": "w_2301", "code to a gl account": "w_2302", "codes them to a different gl account": "w_2303", "cold comfort": "w_2304", "cold comfort, though": "w_2305", "come at this from a different angle": "w_2306", "come back with": "w_2307", "come first": "w_2308", "come in on time": "w_2309", "come out stronger": "w_2310", "come through": "w_2311", "come with": "w_2312", "comes with a whole range of": "w_2313", "commit to a term": "w_2314", "commit to a three-year term": "w_2315", "committed savings": "w_2316", "concentration risk": "w_2317", "consolidating apac and eu volume unlocks a deeper volume discount.": "w_2318", "cook the books": "w_2319", "copy our controller": "w_2320", "copy someone": "w_2321", "cost a fortune": "w_2322", "cost reduction, not cost avoidance": "w_2323", "costing us a fortune": "w_2324", "count as force majeure": "w_2325", "cover it": "w_2326", "create vendor lock-in": "w_2327", "creates vendor lock-in": "w_2328", "cry over spilled milk": "w_2329", "crying over spilled milk": "w_2330", "cut duplicate spend": "w_2331", "cut in half": "w_2332", "cut sb out": "w_2333", "depend on a single vendor": "w_2334", "depending on a single vendor": "w_2335", "dial in": "w_2336", "dialing in": "w_2337", "different question": "w_2338", "different question:": "w_2339", "dig deeper": "w_2340", "disbursement you pass through": "w_2341", "disqualified on the spot": "w_2342", "disqualify from the shortlist": "w_2343", "disqualify them from the shortlist": "w_2344", "doesn't check out": "w_2345", "don't cut us out": "w_2346", "don't excuse": "w_2347", "don't give an inch": "w_2348", "don't miss a thing": "w_2349", "don't shoot the messenger": "w_2350", "don't shoot the messenger!": "w_2351", "don't take it personally": "w_2352", "double what we budgeted": "w_2353", "drag ... out": "w_2354", "drag out": "w_2355", "drag this out": "w_2356", "dress up the numbers": "w_2357", "dress up x as y": "w_2358", "dressing up basic setup as custom development": "w_2359", "drive a hard bargain": "w_2360", "drive the decision": "w_2361", "drives the renewal decision": "w_2362", "drop what you're doing": "w_2363", "early-payment discount": "w_2364", "eat into": "w_2365", "eat into our ebitda margin": "w_2366", "egress charges": "w_2367", "elena handled that well.": "w_2368", "erode leverage": "w_2369", "erode our leverage": "w_2370", "escalation clause": "w_2371", "even so": "w_2372", "every bidder must follow the same rule book during this tender.": "w_2373", "every exception has a clean audit trail for year-end review.": "w_2374", "every sla breach must trigger automatic service credits on the next invoice.": "w_2375", "everybody knows everybody": "w_2376", "extend credit terms": "w_2377", "extended your credit terms": "w_2378", "extending payment terms to net 60 directly improves our cash flow.": "w_2379", "factor in": "w_2380", "factor in our support costs": "w_2381", "fail the three-way match": "w_2382", "failed our three-way match": "w_2383", "fair enough": "w_2384", "fair enough.": "w_2385", "fair point": "w_2386", "fair point.": "w_2387", "fast-track route": "w_2388", "feel the difference": "w_2389", "flag a variance": "w_2390", "flag governance risks early": "w_2391", "flag risks early": "w_2392", "flag something to someone": "w_2393", "flagging it to": "w_2394", "foot the bill": "w_2395", "for approval before anyone signs": "w_2396", "for the record": "w_2397", "for what it's worth": "w_2398", "free of charge": "w_2399", "from a finance standpoint": "w_2400", "full cyber cover": "w_2401", "full ownership of": "w_2402", "get ... aligned": "w_2403", "get ... back under control": "w_2404", "get ... over to you": "w_2405", "get ... up and running": "w_2406", "get a feel for": "w_2407", "get an independent appraisal": "w_2408", "get any concerns on the table": "w_2409", "get board sign-off": "w_2410", "get every stakeholder aligned": "w_2411", "get held up": "w_2412", "get it approved": "w_2413", "get our category segmentation guide updated": "w_2414", "get our local office up and running": "w_2415", "get our vetting pack over to you": "w_2416", "get out of hand": "w_2417", "get sign-off": "w_2418", "get something on the table": "w_2419", "get stakeholders aligned": "w_2420", "get sth updated": "w_2421", "get straight into": "w_2422", "get the full picture": "w_2423", "get this spend back under control": "w_2424", "get through": "w_2425", "get through onboarding": "w_2426", "get to know each other": "w_2427", "gets tied to": "w_2428", "give ... a heads-up": "w_2429", "give ... room to stall": "w_2430", "give a little on": "w_2431", "give a little on payment terms": "w_2432", "give a vendor room to stall": "w_2433", "give me a heads-up": "w_2434", "give me the headlines": "w_2435", "give me until": "w_2436", "give me until after lunch.": "w_2437", "give someone a straight answer": "w_2438", "give up (a right)": "w_2439", "give up leverage": "w_2440", "give up our termination right": "w_2441", "give us a straight answer": "w_2442", "give written sign-off": "w_2443", "gives written sign-off": "w_2444", "glad i caught you": "w_2445", "global turnover": "w_2446", "go back to market": "w_2447", "go for signature": "w_2448", "go on": "w_2449", "go on.": "w_2450", "go out to all bidders": "w_2451", "go out to e-auction": "w_2452", "go out to market": "w_2453", "go over": "w_2454", "go over budget": "w_2455", "go over the volume discount": "w_2456", "go through": "w_2457", "go through line by line": "w_2458", "go through marcus's final quote line by line": "w_2459", "go to the top of": "w_2460", "goes for signature": "w_2461", "goes out to all bidders": "w_2462", "goes to the top of": "w_2463", "going through": "w_2464", "gone through": "w_2465", "good catch": "w_2466", "good to be here.": "w_2467", "got a minute?": "w_2468", "got an independent appraisal": "w_2469", "grab a quick drink": "w_2470", "had a monopoly on": "w_2471", "haggle over": "w_2472", "haggling over": "w_2473", "handle that well": "w_2474", "handover period": "w_2475", "hang on": "w_2476", "hang on.": "w_2477", "hard response times": "w_2478", "hard to argue with": "w_2479", "have a monopoly on": "w_2480", "have leverage": "w_2481", "have to come first": "w_2482", "hear me out": "w_2483", "hear me out.": "w_2484", "hedge the exchange-rate exposure": "w_2485", "hedge the exposure": "w_2486", "held up": "w_2487", "here's my counteroffer": "w_2488", "here's what i'd propose": "w_2489", "here's where i've landed": "w_2490", "here's where i've landed.": "w_2491", "hidden fees": "w_2492", "hidden fees are a deal-breaker": "w_2493", "hidden renewal fees": "w_2494", "hinge on": "w_2495", "hinge on you scoring at least ninety percent": "w_2496", "hit a budget target": "w_2497", "hit a target": "w_2498", "hit our budget target": "w_2499", "hit our margin": "w_2500", "hit our rto and rpo targets": "w_2501", "hit the brakes": "w_2502", "hit the p&l": "w_2503", "hold ... hostage": "w_2504", "hold a buffer": "w_2505", "hold a twenty-day buffer": "w_2506", "hold firm": "w_2507", "hold on": "w_2508", "hold on.": "w_2509", "hold to": "w_2510", "hold to the estimate": "w_2511", "hold up": "w_2512", "hold us hostage": "w_2513", "hold your horses": "w_2514", "holds up": "w_2515", "how serious is it?": "w_2516", "hurt us on": "w_2517", "hurt us on opex, cashflow and working capital": "w_2518", "i assume you've seen": "w_2519", "i can't go a cent lower": "w_2520", "i get it": "w_2521", "i get it.": "w_2522", "i hear you": "w_2523", "i hear you.": "w_2524", "i need to flag": "w_2525", "i think you'll find": "w_2526", "i'd like to know why": "w_2527", "i'd propose": "w_2528", "i'd rather ... than ...": "w_2529", "i'd rather have that debate than guess": "w_2530", "i'd think twice": "w_2531", "i'll be blunt": "w_2532", "i'm afraid not": "w_2533", "i'm all for": "w_2534", "i'm comfortable with this": "w_2535", "idle seats": "w_2536", "if anything": "w_2537", "if hardware delivery slips by two weeks, our regional launch is at risk.": "w_2538", "in a good place": "w_2539", "in direct conflict with": "w_2540", "in exchange for": "w_2541", "in exchange for an early-payment discount": "w_2542", "in it for the long haul": "w_2543", "in place": "w_2544", "in return": "w_2545", "in the open": "w_2546", "in the running for": "w_2547", "in theory": "w_2548", "in this for the long haul": "w_2549", "in writing": "w_2550", "in-scope systems": "w_2551", "include a clean exit clause and data handover plan before we sign.": "w_2552", "indemnify ... in full": "w_2553", "indemnify us in full": "w_2554", "invite at least three vendors to bid": "w_2555", "invite vendors to bid": "w_2556", "is close to insolvency": "w_2557", "is on you": "w_2558", "is stretched": "w_2559", "isn't the bottleneck": "w_2560", "issue a credit note": "w_2561", "issue a full rfp": "w_2562", "issue a proper credit note": "w_2563", "issue an rfp": "w_2564", "issue i need to raise": "w_2565", "issue the award notice": "w_2566", "it gets worse": "w_2567", "it's my budget on the line": "w_2568", "it's not exactly": "w_2569", "it's not negotiable": "w_2570", "joiners and leavers": "w_2571", "jump in": "w_2572", "jump on the call": "w_2573", "jumping on the call": "w_2574", "just in case": "w_2575", "just round the corner": "w_2576", "just so you know": "w_2577", "just this once": "w_2578", "keep ... in stock": "w_2579", "keep critical spare parts in stock": "w_2580", "keep emotion out of it": "w_2581", "keep it off the rumor mill": "w_2582", "keep the momentum going": "w_2583", "keep the politics out of it": "w_2584", "keep things moving": "w_2585", "kick off": "w_2586", "knock-on effect": "w_2587", "know ... inside out": "w_2588", "knows our security requirements inside out": "w_2589", "lag behind": "w_2590", "lag well behind": "w_2591", "laid out": "w_2592", "last-resort remedy": "w_2593", "lay out": "w_2594", "lead time": "w_2595", "lead times": "w_2596", "learn something the hard way": "w_2597", "learned this the hard way": "w_2598", "leave no room for error": "w_2599", "leave someone with": "w_2600", "leave to chance": "w_2601", "leaves almost no room for error": "w_2602", "left us with": "w_2603", "less than the headline": "w_2604", "let anything slide": "w_2605", "let me recap": "w_2606", "let me walk you through": "w_2607", "let something slide": "w_2608", "let us align all key stakeholders on the technical and commercial scoring weights.": "w_2609", "let us review the quarterly spend forecast and explain the budget variance.": "w_2610", "let's be direct": "w_2611", "let's be realistic": "w_2612", "let's be straight with each other": "w_2613", "let's dig deeper": "w_2614", "let's lock it in": "w_2615", "let's move early": "w_2616", "let's start with": "w_2617", "let's talk money": "w_2618", "letting anything slide": "w_2619", "level playing field": "w_2620", "line by line": "w_2621", "lined up": "w_2622", "live tender": "w_2623", "live with": "w_2624", "lock ... down": "w_2625", "lock ... into": "w_2626", "lock all our spend into one region": "w_2627", "lock down": "w_2628", "lock down compliance": "w_2629", "lock in": "w_2630", "lock in the savings": "w_2631", "lock it in": "w_2632", "lock the buffer stock commitment and escalation path into the schedule.": "w_2633", "lock the process down": "w_2634", "lock the scope": "w_2635", "locked in": "w_2636", "locked in to": "w_2637", "locked in to one": "w_2638", "look at insourcing instead of": "w_2639", "look at x instead of y": "w_2640", "look more like a than b": "w_2641", "look off": "w_2642", "looks more like habit than actual cost": "w_2643", "looks off": "w_2644", "lose sleep over": "w_2645", "losing sleep over": "w_2646", "maintenance window": "w_2647", "maintenance windows": "w_2648", "make a call": "w_2649", "make an exception": "w_2650", "make an executive exception": "w_2651", "make our shortlist": "w_2652", "make the shortlist": "w_2653", "map cleanly": "w_2654", "map something to": "w_2655", "mapped to the hedging policy": "w_2656", "material breach": "w_2657", "mean business": "w_2658", "measurable value": "w_2659", "meet me halfway": "w_2660", "meet sb halfway": "w_2661", "migration path": "w_2662", "milestone payment": "w_2663", "month-end close": "w_2664", "move early": "w_2665", "move fast on": "w_2666", "move fast on pricing": "w_2667", "move forward": "w_2668", "move spend from capex to opex": "w_2669", "moves spend from capex to opex": "w_2670", "my advice?": "w_2671", "my recommendation is to": "w_2672", "nail down": "w_2673", "nailed down": "w_2674", "never agreed to": "w_2675", "never commit to a three-year cloud spend floor without priya's architecture review.": "w_2676", "nice try": "w_2677", "nice try.": "w_2678", "nickel-and-dime you": "w_2679", "no exceptions": "w_2680", "no offence, but": "w_2681", "no such thing as a free lunch": "w_2682", "not exactly": "w_2683", "not give an inch": "w_2684", "not if": "w_2685", "not impressed": "w_2686", "not negotiable": "w_2687", "now we're talking": "w_2688", "off the table": "w_2689", "offboarding plan": "w_2690", "on a landed-cost basis": "w_2691", "on call 24/7": "w_2692", "on file": "w_2693", "on the balance sheet": "w_2694", "on the high side": "w_2695", "on the line": "w_2696", "on the spot": "w_2697", "on top": "w_2698", "one shared scorecard": "w_2699", "open-ended dinners": "w_2700", "open-ended indexation": "w_2701", "opex impact": "w_2702", "our business case": "w_2703", "our data shows": "w_2704", "our market benchmark shows your renewal quote is twenty percent above peers.": "w_2705", "out of line with the market": "w_2706", "out of region": "w_2707", "out of the box": "w_2708", "own that risk": "w_2709", "own the risk": "w_2710", "pad by": "w_2711", "pad the hours": "w_2712", "padded labor by thirty percent": "w_2713", "padding the hours": "w_2714", "paper trail": "w_2715", "parking minor bugs": "w_2716", "pass inspection": "w_2717", "pass through": "w_2718", "pay for itself": "w_2719", "pay for shelfware": "w_2720", "pay on terms": "w_2721", "paying for shelfware": "w_2722", "payment terms": "w_2723", "pile up": "w_2724", "plain and simple": "w_2725", "plan around": "w_2726", "play by the same rules": "w_2727", "play the ... card": "w_2728", "play the monopoly card": "w_2729", "plays by the same rules": "w_2730", "please confirm cfo approval before we issue the purchase order.": "w_2731", "point taken": "w_2732", "point taken.": "w_2733", "port congestion": "w_2734", "predictable cash flow": "w_2735", "prevention, not cure": "w_2736", "price in": "w_2737", "price protection": "w_2738", "pull the plug": "w_2739", "push ... over budget": "w_2740", "push back": "w_2741", "push back on": "w_2742", "push back on governance": "w_2743", "push back on the exclusivity": "w_2744", "push costs up": "w_2745", "push our costs up": "w_2746", "push the price up": "w_2747", "pushed back": "w_2748", "pushed you over budget": "w_2749", "put ... at risk": "w_2750", "put ... in place": "w_2751", "put ... in writing": "w_2752", "put a solid contingency plan in place": "w_2753", "put all your eggs in one basket": "w_2754", "put in a request": "w_2755", "put in writing": "w_2756", "put it in writing": "w_2757", "put one in": "w_2758", "put someone's mind at ease": "w_2759", "put that in writing": "w_2760", "put together": "w_2761", "put your mind at ease": "w_2762", "put your rto and rpo at risk": "w_2763", "put yourself in my shoes": "w_2764", "putting all our eggs in one basket": "w_2765", "qualify for": "w_2766", "quick question": "w_2767", "quick question:": "w_2768", "quote against a specification": "w_2769", "quotes against one specification": "w_2770", "rain or shine": "w_2771", "raise a po": "w_2772", "raise a requisition": "w_2773", "raise an issue": "w_2774", "raised a requisition": "w_2775", "ran a fresh rfi": "w_2776", "ran the should-cost and tco models": "w_2777", "ready to step in": "w_2778", "real cost reduction here, not cost avoidance": "w_2779", "recharge a cost intercompany": "w_2780", "recharge the cost intercompany": "w_2781", "recommend we ...": "w_2782", "reconcile against the po": "w_2783", "reconcile every invoice against the po": "w_2784", "recoverable as input tax": "w_2785", "red tape": "w_2786", "region by region": "w_2787", "reissue an invoice": "w_2788", "reissue the invoices": "w_2789", "related party": "w_2790", "release a payment": "w_2791", "release any payment": "w_2792", "remediation window": "w_2793", "remove the auto-renewal clause and cap annual uplift at three percent.": "w_2794", "response time": "w_2795", "response times": "w_2796", "reverse a debit": "w_2797", "reverse last month's incorrect debit": "w_2798", "review ... against our benchmark": "w_2799", "review your quotation against our benchmark": "w_2800", "right down to": "w_2801", "right down to the ledger": "w_2802", "right-sizing idle cloud instances cuts monthly opex without hurting performance.": "w_2803", "rock the boat": "w_2804", "roll ... out to": "w_2805", "roll the tco approach out to": "w_2806", "root cause": "w_2807", "root-cause analysis": "w_2808", "round the corner": "w_2809", "run ... by": "w_2810", "run a competitive tender": "w_2811", "run a should-cost model": "w_2812", "run a single competitive tender": "w_2813", "run an rfi": "w_2814", "run the pricing summary by sarah": "w_2815", "running smoothly": "w_2816", "sales talk": "w_2817", "save the champagne for": "w_2818", "say otherwise": "w_2819", "says otherwise": "w_2820", "scope creep": "w_2821", "scope's locked": "w_2822", "see ... coming a mile away": "w_2823", "see risks coming a mile away": "w_2824", "service credit": "w_2825", "service credits": "w_2826", "set in stone": "w_2827", "settle in": "w_2828", "settling in": "w_2829", "shared scorecard": "w_2830", "sharpen your pencil": "w_2831", "she's known for": "w_2832", "shifting this hardware capex to flexible opex protects our ebitda margin.": "w_2833", "short on time": "w_2834", "show up as": "w_2835", "show up on": "w_2836", "show up on the balance sheet": "w_2837", "show us your latest soc2 audit report and regional data residency terms.": "w_2838", "showing up as separate charges": "w_2839", "side by side": "w_2840", "side conversations": "w_2841", "sign an nda": "w_2842", "sign off": "w_2843", "sign off on": "w_2844", "sign off on the number": "w_2845", "sign off on the savings": "w_2846", "sign our nda": "w_2847", "signed off": "w_2848", "signed off on": "w_2849", "signed-off deliverable": "w_2850", "sit in escrow": "w_2851", "sit in payables": "w_2852", "sits in escrow": "w_2853", "sits on the balance sheet": "w_2854", "skip the pitch": "w_2855", "skip the pitch.": "w_2856", "slip in": "w_2857", "slipped in": "w_2858", "soc2 type ii report": "w_2859", "sorry to jump in": "w_2860", "spare us the excuses": "w_2861", "speak for itself": "w_2862", "speak for themselves": "w_2863", "speaks for itself": "w_2864", "spell out": "w_2865", "spelled out": "w_2866", "split the bill": "w_2867", "stack up against": "w_2868", "stacks up well against": "w_2869", "stand behind": "w_2870", "stand up to scrutiny": "w_2871", "stands up to scrutiny": "w_2872", "stay in control": "w_2873", "stick to the facts": "w_2874", "sticker price": "w_2875", "stop right there": "w_2876", "strong procurement governance protects us from single-source risk.": "w_2877", "take ... down": "w_2878", "take ... off": "w_2879", "take ... out of": "w_2880", "take a bite out of": "w_2881", "take a hit": "w_2882", "take everything down": "w_2883", "take fifteen percent off": "w_2884", "take full responsibility for": "w_2885", "take full responsibility for fixing this": "w_2886", "take it from there": "w_2887", "take our word for it": "w_2888", "take out a clause": "w_2889", "take out that travel reimbursement clause": "w_2890", "take this to another vendor": "w_2891", "take twelve percent out of": "w_2892", "takes the cost risk off the table": "w_2893", "taking a hit": "w_2894", "taking a second hit": "w_2895", "termination for convenience": "w_2896", "test the water": "w_2897", "thanks for flying in": "w_2898", "thanks for making time": "w_2899", "thanks for staying late": "w_2900", "that sounds like a threat.": "w_2901", "that won't fly": "w_2902", "that's all on us": "w_2903", "that's hard to argue with.": "w_2904", "that's how i like it": "w_2905", "that's not what we're seeing.": "w_2906", "that's steep": "w_2907", "that's the attitude": "w_2908", "the audit says otherwise.": "w_2909", "the ball's in our court": "w_2910", "the bar is high": "w_2911", "the bells and whistles": "w_2912", "the bottleneck": "w_2913", "the budget for this setup is tight": "w_2914", "the budget is tight": "w_2915", "the business case delivers measurable roi within nine months.": "w_2916", "the claim breakdown": "w_2917", "the cost sits in payables": "w_2918", "the deal stalls": "w_2919", "the fine print": "w_2920", "the floor is yours": "w_2921", "the floor's yours": "w_2922", "the hard part's done": "w_2923", "the headline is": "w_2924", "the numbers speak for themselves": "w_2925", "the root cause": "w_2926", "the tco actually holds up": "w_2927", "the year-one price": "w_2928", "there's no such thing as a free lunch": "w_2929", "think of it like": "w_2930", "think through": "w_2931", "think twice": "w_2932", "this is standard for": "w_2933", "this is what happens when": "w_2934", "thought through": "w_2935", "throw a schedule off": "w_2936", "thrown our whole schedule off": "w_2937", "tidy up": "w_2938", "tidy up a couple of terms": "w_2939", "tie ... to": "w_2940", "tie back to": "w_2941", "tie back to our fiscal baseline": "w_2942", "tie part of that efficiency gain to": "w_2943", "tie up working capital": "w_2944", "tied to milestones": "w_2945", "ties up working capital": "w_2946", "tight delivery window": "w_2947", "tight delivery windows": "w_2948", "time and materials": "w_2949", "time-and-materials billing": "w_2950", "tiptoe around": "w_2951", "to be clear": "w_2952", "to be fair": "w_2953", "today's all about": "w_2954", "took a withholding hit": "w_2955", "trace back to": "w_2956", "track against": "w_2957", "track record": "w_2958", "tracked against": "w_2959", "turn around a quote": "w_2960", "underwrite a policy": "w_2961", "underwrite a separate policy": "w_2962", "up front": "w_2963", "up to speed": "w_2964", "use leverage": "w_2965", "use that leverage": "w_2966", "volume discount": "w_2967", "waive the audit fee": "w_2968", "waive the fee": "w_2969", "walk me through": "w_2970", "walk through": "w_2971", "walk with me": "w_2972", "walk you through": "w_2973", "warranty terms": "w_2974", "way over budget": "w_2975", "way over our budget": "w_2976", "we can live with": "w_2977", "we can work with that.": "w_2978", "we cannot award the contract until legal and security sign off.": "w_2979", "we have a deal.": "w_2980", "we must adjust software licenses to match our actual active headcount.": "w_2981", "we need to lock in the fx rate or settle in usd to limit exposure.": "w_2982", "we never agreed to": "w_2983", "we stay in control": "w_2984", "we submitted the monthly accrual estimates before financial close.": "w_2985", "we will turn this cost around and deliver verified hard savings.": "w_2986", "we'd be looking at": "w_2987", "we'll take it from there": "w_2988", "we're looking at": "w_2989", "we're not going over budget": "w_2990", "we're not tiptoeing around this": "w_2991", "we're past vague promises": "w_2992", "we're short on time": "w_2993", "we've built in": "w_2994", "we've got real leverage": "w_2995", "we've priced in": "w_2996", "well above market benchmark": "w_2997", "well above our market benchmark": "w_2998", "what about ...?": "w_2999", "what about resilience?": "w_3000", "what does that do to": "w_3001", "what exactly did you find?": "w_3002", "what's on the agenda?": "w_3003", "what's the data telling us": "w_3004", "what's the market data telling us": "w_3005", "what's the next step?": "w_3006", "where someone stands against": "w_3007", "where there's smoke, there's fire": "w_3008", "where they stand against": "w_3009", "why the sudden ...?": "w_3010", "why the sudden pressure": "w_3011", "will cover it": "w_3012", "will do": "w_3013", "will do.": "w_3014", "win the bid": "w_3015", "win-win deal": "w_3016", "win-win deals": "w_3017", "wipe out": "w_3018", "wipes out": "w_3019", "wise words": "w_3020", "with a markup on top": "w_3021", "with fresh eyes": "w_3022", "with respect": "w_3023", "withholding tax position": "w_3024", "without consent": "w_3025", "won the core software bid": "w_3026", "won't cut it": "w_3027", "won't go through": "w_3028", "won't hesitate to": "w_3029", "work out": "w_3030", "work out what paying upfront really costs us": "w_3031", "work through": "w_3032", "working through": "w_3033", "worst case": "w_3034", "wrap up": "w_3035", "wrapped up": "w_3036", "write into the contract": "w_3037", "written into the contract": "w_3038", "x doesn't excuse y": "w_3039", "year-one price": "w_3040", "you don't miss a thing": "w_3041", "you drive a hard bargain": "w_3042", "you have my word": "w_3043", "you mean business": "w_3044", "you'll have my approval": "w_3045", "you've made your point": "w_3046", "your ar team keeps chasing us": "w_3047", "zero tolerance": "w_3048"};
const V4_VOICE_MAP = {
  Alex: "Charon", Sarah: "Kore", Priya: "Zephyr",
  Marcus: "Puck", Kenji: "Orus", Elena: "Aoede"
};
const v4WordAudioEl = new Audio();
let v4WordGen = 0;
/* v4.7.5: stop the word/sentence player; a stale play() rejection is then ignored */
window.v4StopWordAudio = function() { v4WordGen++; try { v4WordAudioEl.pause(); v4WordAudioEl.onerror = null; } catch (e) {} };

/* v4.1.0 Auto-detect GitHub Pages / HTTP(S) static audio root so online users need ZERO manual import */
function v4OnlineAudioRoot() {
  if (location.protocol !== "http:" && location.protocol !== "https:") return null;
  if (/\/m(\/index\.html|\/)?$/i.test(location.pathname)) return "../audio";
  return "./audio";
}

window.v3HasAudio = function(epId, line) {
  if (!line) return false;
  if (v3Audio.urls[v3ClipKey(epId, line)] || localStorage.getItem(K_AUDIO_BASE)) return true;
  return !!v4OnlineAudioRoot();
};

window.v3ClipUrl = function(epId, line, slow) {
  const k = v3ClipKey(epId, line, slow);
  if (v3Audio.urls[k]) return v3Audio.urls[k];
  if (slow && v3Audio.urls[v3ClipKey(epId, line, false)]) return null;
  const base = localStorage.getItem(K_AUDIO_BASE);
  if (base) return `${base.replace(/\/$/, "")}/${epId}/${k}.mp3`;
  const onlineRoot = v4OnlineAudioRoot();
  if (onlineRoot) {
    if (slow) return null; // caller slows normal clip to 0.8x automatically
    return `${onlineRoot}/dialogue/${k}.mp3`;
  }
  return null;
};


function v4NormWordKey(w) {
  return String(w || "").trim().toLowerCase()
    .replace(/^[.,!?;:"'()\[\]]+|[.,!?;:"'()\[\]]+$/g, "")
    .replace(/\s+/g, " ");
}

/* Pure-JS Zero-Dependency ZIP Unpacker (supports Store=0 & Deflate=8 via DecompressionStream) */
async function v4UnzipEntries(file) {
  const buf = await file.arrayBuffer();
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
    if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd === -1) throw new Error("不是有效的 ZIP 文件");
  const count = view.getUint16(eocd + 10, true);
  let ptr = view.getUint32(eocd + 16, true);
  const out = [];
  const dec = new TextDecoder("utf-8");
  for (let i = 0; i < count; i++) {
    if (view.getUint32(ptr, true) !== 0x02014b50) break;
    const method = view.getUint16(ptr + 10, true);
    const compSize = view.getUint32(ptr + 20, true);
    const nameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localOff = view.getUint32(ptr + 42, true);
    const name = dec.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
    ptr += 46 + nameLen + extraLen + commentLen;
    if (name.endsWith("/")) continue;
    const baseName = name.split("/").pop();
    const lNameLen = view.getUint16(localOff + 26, true);
    const lExtraLen = view.getUint16(localOff + 28, true);
    const dataStart = localOff + 30 + lNameLen + lExtraLen;
    const compSlice = bytes.subarray(dataStart, dataStart + compSize);
    let rawData;
    if (method === 0) {
      rawData = compSlice;
    } else if (method === 8 && typeof DecompressionStream !== "undefined") {
      const ds = new DecompressionStream("deflate-raw");
      const stream = new Blob([compSlice]).stream().pipeThrough(ds);
      rawData = new Uint8Array(await new Response(stream).arrayBuffer());
    } else {
      continue;
    }
    const mime = baseName.toLowerCase().endsWith(".wav") ? "audio/wav" : "audio/mpeg";
    out.push({ name: baseName, blob: new Blob([rawData], { type: mime }) });
  }
  return out;
}

/* Parse clip key: supports EP01_L001.mp3, EP01_L01_Sarah.wav, w_0001.mp3 */
function v4ParseAudioKey(filename) {
  let m = filename.match(/^(EP\d{2})_L(\d{2,3})(?:_[A-Za-z]+)?(_slow)?\.(mp3|m4a|ogg|wav)$/i);
  if (m) return `${m[1].toUpperCase()}_L${m[2].padStart(3, "0")}${m[3] ? "_slow" : ""}`;
  m = filename.match(/^(w_\d{4})\.(mp3|m4a|ogg|wav)$/i);
  if (m) return m[1].toLowerCase();
  return null;
}

/* Override v3LoadAudioFiles to support ZIP + dual naming + word audio + batch IDB writes */
window.v3LoadAudioFiles = async function(fileList) {
  if (!v3Audio.db) v3Audio.db = await v3IdbOpen();
  const statusEl = document.getElementById("v3AudioStatus");
  const itemsToStore = [];
  for (const f of [...fileList]) {
    if (/\.zip$/i.test(f.name)) {
      if (statusEl) statusEl.textContent = `正在解压 ${f.name}…`;
      try {
        const entries = await v4UnzipEntries(f);
        for (const e of entries) {
          const k = v4ParseAudioKey(e.name);
          if (k) itemsToStore.push({ k, blob: e.blob });
        }
      } catch (err) {
        console.error(err);
        if (typeof v3Toast === "function") v3Toast("ZIP 解压失败：" + err.message);
      }
    } else {
      const k = v4ParseAudioKey(f.name);
      if (k) itemsToStore.push({ k, blob: f });
    }
  }
  let n = 0;
  const BATCH = 120;
  for (let i = 0; i < itemsToStore.length; i += BATCH) {
    const slice = itemsToStore.slice(i, i + BATCH);
    for (const it of slice) {
      if (v3Audio.urls[it.k]) { try { URL.revokeObjectURL(v3Audio.urls[it.k]); } catch (e) {} }
      v3Audio.urls[it.k] = URL.createObjectURL(it.blob);
      n++;
    }
    if (v3Audio.db) {
      await new Promise((resolve) => {
        try {
          const tx = v3Audio.db.transaction("clips", "readwrite");
          const st = tx.objectStore("clips");
          for (const it of slice) st.put(it.blob, it.k);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch (e) { resolve(); }
      });
    }
    if (statusEl && itemsToStore.length > 50) {
      statusEl.textContent = `正在写入真人音频缓存：${Math.min(i + BATCH, itemsToStore.length)} / ${itemsToStore.length}…`;
    }
  }
  v3Audio.count = Object.keys(v3Audio.urls).length;
  v3RenderAudioStatus();
  if (typeof renderScriptList === "function") renderScriptList();
  return n;
};

/* Override v3RenderAudioStatus to show Dialogue vs Word counts separately */
window.v3RenderAudioStatus = function() {
  const el = document.getElementById("v3AudioStatus"); if (!el) return;
  const base = localStorage.getItem(K_AUDIO_BASE);
  const keys = Object.keys(v3Audio.urls);
  const epKeys = keys.filter(k => k.startsWith("EP"));
  const wKeys = keys.filter(k => k.startsWith("w_"));
  const eps = new Set(epKeys.map(k => k.slice(0, 4)));
  if (epKeys.length || wKeys.length) {
    el.innerHTML = `<span class="v4-audio-pill">真人语音已就绪</span> 台词 <b>${epKeys.length}</b>/692 句（${eps.size} 集） · 单词/搭配 <b>${wKeys.length}</b>/3253 条`;
  } else if (base) {
    el.innerHTML = `按地址加载：${V3.esc(base)}/EPxx/EPxx_L001.mp3`;
  } else if (v4OnlineAudioRoot()) {
    el.innerHTML = `<span class="v4-audio-pill">在线真人语音已自动就绪</span> 692 句对白 + 3,253 条单词/搭配/软表达（无需手动导入，打开即播）`;
  } else {
    el.innerHTML = `离线单文件模式：请点击上方蓝紫色按钮导入 <b>App音频包_v4.0.0</b> 中的 8 个 ZIP（只需导入一次）。`;
  }
};

/* v4.3.1 Full 692-Line Sentence Index for Mindmap / Review CheatBox / Anywhere */
let V4_SENTENCE_INDEX = null;
/* v4.6.0 Register 150 Soft Expressions + 55 Category Ops Terms (w_3049..w_3253) into V4_WORD_INDEX */
(function registerV46AudioIndex() {
  if (typeof V46_EXPANSION === "undefined" || typeof V4_WORD_INDEX === "undefined") return;
  const reg = (txt, key) => {
    if (!txt || !key) return;
    const k1 = String(txt).trim().toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "");
    const k2 = String(txt).toLowerCase().replace(/[^a-z0-9']+/g, " ").trim();
    if (k1) V4_WORD_INDEX[k1] = key;
    if (k2) V4_WORD_INDEX[k2] = key;
  };
  for (const x of (V46_EXPANSION.soft_expressions || [])) reg(x.polite, x.audioKey);
  for (const x of (V46_EXPANSION.ops_terms || [])) reg(x.en, x.audioKey);
})();

function v4NormSentence(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u2013\u2014]/g, " ")
    .replace(/[^a-z0-9'\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function v4EnsureSentenceIndex() {
  if (V4_SENTENCE_INDEX) return V4_SENTENCE_INDEX;
  V4_SENTENCE_INDEX = new Map();
  if (typeof BUILTIN_SCRIPTS !== "undefined") {
    for (const [epId, ep] of Object.entries(BUILTIN_SCRIPTS)) {
      const dlg = ep && ep.dialogue ? ep.dialogue : [];
      for (let i = 0; i < dlg.length; i++) {
        const line = dlg[i];
        const k = v4NormSentence(line.en);
        if (k && !V4_SENTENCE_INDEX.has(k)) {
          V4_SENTENCE_INDEX.set(k, { epId, line });
        }
      }
    }
  }
  return V4_SENTENCE_INDEX;
}
function v4FindDialogueClip(text) {
  const idx = v4EnsureSentenceIndex();
  const k = v4NormSentence(text);
  if (!k) return null;
  if (idx.has(k)) return idx.get(k);
  if (k.length >= 24) {
    for (const [sk, val] of idx.entries()) {
      if (sk.includes(k) || k.includes(sk)) return val;
    }
  }
  return null;
}

window.v4PlayPlaceAudio = function(idx) {
  if (typeof v3Place === "undefined" || !v3Place.items || !v3Place.items[idx]) return;
  const it = v3Place.items[idx];
  if (!it.audio) return;
  const prevEp = state.epId;
  state.epId = it.ep;
  v3SpeakLine(it.audio, false, null);
  state.epId = prevEp;
};

/* Override speakWord to play Real Gemini Human MP3 first (692 dialogue lines + 3,048 words/chunks)! */
window.speakWord = function(word) {
  pausePlayback();
  let url = null;
  // 1. Check 692 full dialogue sentences first (Mindmap, Review CheatBox, etc.)
  const hit = v4FindDialogueClip(word);
  if (hit && typeof v3ClipUrl === "function") {
    url = v3ClipUrl(hit.epId, hit.line, false);
  }
  // 2. Check 3,048 deduplicated words & collocations
  if (!url) {
    const nk = v4NormWordKey(word);
    const nkStrip = v4NormSentence(word);
    const wId = V4_WORD_INDEX[nk] || V4_WORD_INDEX[nkStrip];
    url = wId ? v3Audio.urls[wId] : null;
    if (!url && wId) {
      const base = localStorage.getItem(K_AUDIO_BASE);
      if (base) {
        url = `${base.replace(/\/+$/, "")}/words/${wId}.mp3`;
      } else {
        const onlineRoot = v4OnlineAudioRoot();
        if (onlineRoot) url = `${onlineRoot}/words/${wId}.mp3`;
      }
    }
  }
  if (url) {
    try {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      const g = ++v4WordGen; let fell = false;
      const fallback = () => { if (fell || g !== v4WordGen) return; fell = true; v4FallbackSpeakWord(word); };
      v4WordAudioEl.pause();
      v4WordAudioEl.onerror = fallback; // file missing / failed to load
      v4WordAudioEl.src = url;
      v4WordAudioEl.playbackRate = 1.0;
      const p = v4WordAudioEl.play();
      if (p && p.catch) p.catch((err) => {
        if (g !== v4WordGen || (typeof v3IsAbortErr === "function" && v3IsAbortErr(err))) return; // replaced by a newer clip
        if (err && err.name === "NotAllowedError") return; // blocked until the next tap; no computer voice on top
        fallback();
      });
      return;
    } catch (e) {}
  }
  v4FallbackSpeakWord(word);
};

function v4FallbackSpeakWord(word) {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = "en-US";
    u.rate = 0.88;
    window.speechSynthesis.speak(u);
  }
}

/* Override v3RpSpeak: Real Gemini TTS via user's BYOK Gemini API key when available */
function v4PcmToWavBlob(pcmBytes, sampleRate = 24000) {
  const wav = new ArrayBuffer(44 + pcmBytes.length);
  const v = new DataView(wav);
  const wr = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  wr(0, "RIFF"); v.setUint32(4, 36 + pcmBytes.length, true); wr(8, "WAVE");
  wr(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  wr(36, "data"); v.setUint32(40, pcmBytes.length, true);
  new Uint8Array(wav, 44).set(pcmBytes);
  return new Blob([wav], { type: "audio/wav" });
}

/* v4.7.0 Centralized AI Voice Config (official GA TTS model; easy single-point replacement) */
const V4_AI_CONFIG = window.V4_AI_CONFIG = {
  ttsModel: "gemini-3.8-flash-lite-tts",
  ttsModelStorageKey: "gpe_gemini_tts_model_v47",
  ttsEndpointBase: "https://generativelanguage.googleapis.com/v1beta/models",
  ttsTimeoutMs: 15000
};

function v4ShowRpVoiceNotice(msg) {
  try {
    const log = document.getElementById("aiChatLog");
    if (log) {
      let el = log.querySelector(".rp-voice-notice");
      if (!el) {
        el = document.createElement("div");
        el.className = "rp-voice-notice";
        el.style.cssText = "font-size:12px;color:var(--muted,#64748B);padding:4px 8px;margin:4px 0;border-left:2px solid #D97706;background:rgba(217,119,6,0.06);border-radius:4px;";
        log.appendChild(el);
      }
      el.textContent = msg;
      log.scrollTop = log.scrollHeight;
    }
    if (typeof v3Toast === "function") v3Toast(msg);
  } catch (e) {}
}

window.v3RpSpeak = async function(text) {
  const key = (
    (typeof v3GemKey === "function" ? v3GemKey() : "") ||
    localStorage.getItem("gpe_gemini_byok_v15") ||
    localStorage.getItem("gpe_byok_key") ||
    ""
  ).trim();
  const persona = (typeof v3Rp !== "undefined" && v3Rp.persona) ? v3Rp.persona : "Sarah";
  const voiceName = V4_VOICE_MAP[persona] || "Kore";
  const ttsModel = (localStorage.getItem(V4_AI_CONFIG.ttsModelStorageKey) || V4_AI_CONFIG.ttsModel).trim();
  let fellBack = false;
  if (key) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), V4_AI_CONFIG.ttsTimeoutMs) : null;
    try {
      const url = `${V4_AI_CONFIG.ttsEndpointBase}/${encodeURIComponent(ttsModel)}:generateContent`;
      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        signal: ctrl ? ctrl.signal : undefined,
        body: JSON.stringify({
          contents: [{ parts: [{ text: String(text) }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } }
          }
        })
      });
      if (timer) clearTimeout(timer);
      if (resp && resp.ok) {
        const data = await resp.json();
        const b64 = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (b64) {
          const bin = atob(b64);
          const pcm = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) pcm[i] = bin.charCodeAt(i);
          const blob = v4PcmToWavBlob(pcm, 24000);
          const u = URL.createObjectURL(blob);
          if (typeof v3Audio !== "undefined") { v3Audio.gen++; try { v3Audio.el.pause(); } catch (e) {} }
          v4WordGen++;
          v4WordAudioEl.pause();
          v4WordAudioEl.onerror = null;
          v4WordAudioEl.src = u;
          v4WordAudioEl.onended = () => URL.revokeObjectURL(u);
          try { await v4WordAudioEl.play(); }
          catch (pe) { if (pe && pe.name === "AbortError") return; throw pe; } // replaced by newer audio: no computer voice on top
          return;
        }
      }
      fellBack = true;
    } catch (e) {
      if (timer) clearTimeout(timer);
      fellBack = true;
      console.warn("Gemini RP TTS fallback:", e);
    }
  }
  if (fellBack) {
    v4ShowRpVoiceNotice(`Gemini 语音（${ttsModel}）调用失败，已自动切换浏览器语音朗读，对话不受影响。`);
  }
  if ("speechSynthesis" in window) {
    try { v3SpeakTts({ en: text, speaker: persona }, 0.96, null); } catch (e) {}
  }
};

/* Theme Toggle & Live Playing Halo */
(function initV4UI() {
  const K_THEME = "gpe_v42_theme";
  const applyTheme = (t) => {
    document.body.classList.toggle("theme-dark", t === "dark");
    const btn = document.getElementById("btnThemeToggle");
    if (btn) btn.textContent = t === "dark" ? "浅色" : "暗夜";
  };
  applyTheme(localStorage.getItem(K_THEME) || "light");
  document.getElementById("btnThemeToggle")?.addEventListener("click", () => {
    const next = document.body.classList.contains("theme-dark") ? "light" : "dark";
    localStorage.setItem(K_THEME, next);
    applyTheme(next);
  });
  document.getElementById("v4AudioZip")?.addEventListener("change", async (e) => {
    if (!e.target.files?.length) return;
    const n = await v3LoadAudioFiles(e.target.files);
    if (typeof v3Toast === "function") v3Toast(`成功导入 ${n} 条真人语音`);
    e.target.value = "";
  });
  // Sync playing halo on player-card
  const origStart = window.startPlayback;
  if (typeof origStart === "function") {
    window.startPlayback = function() {
      document.querySelector(".player-card")?.classList.add("v4-playing");
      return origStart.apply(this, arguments);
    };
  }
  const origPause = window.pausePlayback;
  if (typeof origPause === "function") {
    window.pausePlayback = function() {
      document.querySelector(".player-card")?.classList.remove("v4-playing");
      return origPause.apply(this, arguments);
    };
  }
  // Re-render audio status once restored
  setTimeout(() => { try { v3RenderAudioStatus(); } catch (e) {} }, 400);
})();

/* ==========================================================================
   v4.3.0 Swiss Editorial Shell Sync (Page H1, Theater Toggle, Status Pills)
   ========================================================================== */
(function initV5Shell() {
  const TAB_TITLES = {
    today: "今日计划与进度",
    live: "剧集学习 · 词汇",
    script: "剧集学习 · 台词",
    review: "剧集学习 · 复盘测验",
    episodes: "剧集学习 · 剧集",
    srs: "复习 · 词卡",
    dictation: "复习 · 听写",
    mindmap: "复习 · 导图",
    speaking: "口语与写作 · 跟读对话",
    shadowing: "口语与写作 · 真实素材",
    email: "口语与写作 · 邮件",
    placement: "我的 · 入学测试",
    cast: "我的 · 6 位主角"
  };
  const THEATER_TABS = new Set(["live", "script", "review", "dictation", "speaking"]);
  let userManualTheater = null;

  function applyTheater(open) {
    document.body.setAttribute("data-theater", open ? "open" : "closed");
    const btn = document.getElementById("btnHeaderTheater");
    if (btn) btn.textContent = open ? "收起剧场" : "展开剧场";
  }

  const PARENT_TAB = {
    script: "live",
    review: "live",
    mindmap: "srs",
    cast: "episodes",
    shadowing: "speaking"
  };

  function syncHeader(tab) {
    const h1 = document.getElementById("deskPageTitle");
    if (h1 && TAB_TITLES[tab]) h1.textContent = TAB_TITLES[tab];
    document.querySelectorAll(".desk-sidebar .tab-btn").forEach(b => b.classList.remove("parent-active"));
    const pTab = PARENT_TAB[tab];
    if (pTab) {
      const pb = document.querySelector(`.desk-sidebar .tab-btn[data-tab="${pTab}"]`);
      if (pb) pb.classList.add("parent-active");
    }
    const epPill = document.getElementById("deskEpPill");
    if (epPill && typeof state !== "undefined" && state.epId) epPill.textContent = "当前 " + state.epId;
    if (!document.body.classList.contains("ios")) {
      const shouldOpen = userManualTheater !== null ? userManualTheater : THEATER_TABS.has(tab);
      applyTheater(shouldOpen);
    }
  }

  const toggleTheater = () => {
    const isOpen = document.body.getAttribute("data-theater") === "open";
    userManualTheater = !isOpen;
    applyTheater(!isOpen);
  };
  document.getElementById("btnTogglePlayer")?.addEventListener("click", toggleTheater);
  document.getElementById("btnHeaderTheater")?.addEventListener("click", toggleTheater);

  const origSwitch = window.switchTab;
  if (typeof origSwitch === "function") {
    window.switchTab = function(tab) {
      userManualTheater = null;
      const ret = origSwitch.apply(this, arguments);
      syncHeader(tab);
      return ret;
    };
  }

  const origSelectEp = window.selectEpisode;
  if (typeof origSelectEp === "function") {
    window.selectEpisode = function() {
      const ret = origSelectEp.apply(this, arguments);
      const epPill = document.getElementById("deskEpPill");
      if (epPill && typeof state !== "undefined" && state.epId) epPill.textContent = "当前 " + state.epId;
      return ret;
    };
  }

  // Sync audio status pill text
  const syncAudioPill = () => {
    const pill = document.getElementById("deskAudioStatusPill");
    if (!pill) return;
    const isOnline = typeof v4OnlineAudioRoot === "function" && !!v4OnlineAudioRoot();
    const cached = (typeof v3Audio !== "undefined" && v3Audio.map) ? v3Audio.map.size : 0;
    if (isOnline) pill.textContent = "在线真人语音已启用";
    else if (cached > 0) pill.textContent = `本地真人语音 · ${cached} 条`;
    else pill.textContent = "待导入音频包 / 在线自动启用";
  };
  setTimeout(syncAudioPill, 600);
  setTimeout(syncAudioPill, 1800);

  // Desktop starts on the Today Bento Dashboard by default
  if (!document.body.classList.contains("ios") && typeof window.switchTab === "function") {
    setTimeout(() => {
      if (!document.body.classList.contains("ios")) window.switchTab("today");
    }, 0);
  }
})();

/* ==========================================================================
   v4.7.0 Encrypted GitHub Gist Cloud Sync (Web Crypto AES-GCM + Email Opt-In)
   ========================================================================== */
(function initV4GistSync() {
  const K_TOKEN = "gpe_gist_token";
  const K_GIST_ID = "gpe_gist_id";
  const K_PASS = "gpe_gist_passphrase";
  const K_SYNC_EMAIL = "gpe_gist_sync_email";
  const K_AUTO = "gpe_gist_auto";
  const K_LAST = "gpe_gist_last";
  const K_LEGACY_WARN = "gpe_gist_legacy_old_id";
  const ENC_GIST_FILE = "gpe_progress_encrypted.json";
  const LEGACY_GIST_FILE = "gpe_progress_backup.json";
  const PBKDF2_ITER = 210000;
  let syncInFlight = false;
  let debounceTimer = null;

  function toB64(bytes) {
    let bin = "";
    const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
    return btoa(bin);
  }
  function fromB64(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function getCryptoSubtle() {
    const c = (typeof window !== "undefined" && window.crypto) || (typeof globalThis !== "undefined" && globalThis.crypto);
    if (!c || !c.subtle) throw new Error("当前浏览器环境不支持 Web Crypto（需 HTTPS 或 localhost）");
    return c;
  }
  async function deriveAesKey(passphrase, saltBytes, iterations) {
    const c = getCryptoSubtle();
    const enc = new TextEncoder();
    const keyMat = await c.subtle.importKey("raw", enc.encode(passphrase), { name: "PBKDF2" }, false, ["deriveKey"]);
    return c.subtle.deriveKey(
      { name: "PBKDF2", salt: saltBytes, iterations: iterations || PBKDF2_ITER, hash: "SHA-256" },
      keyMat,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }
  async function encryptPayload(obj, passphrase) {
    if (!passphrase || !String(passphrase).trim()) throw new Error("缺少加密同步口令");
    const c = getCryptoSubtle();
    const salt = c.getRandomValues(new Uint8Array(16));
    const iv = c.getRandomValues(new Uint8Array(12));
    const key = await deriveAesKey(String(passphrase), salt, PBKDF2_ITER);
    const plain = new TextEncoder().encode(JSON.stringify(obj));
    const ct = await c.subtle.encrypt({ name: "AES-GCM", iv }, key, plain);
    return {
      format: "gpe_enc_v1",
      alg: "AES-GCM",
      kdf: "PBKDF2-SHA256",
      iter: PBKDF2_ITER,
      salt: toB64(salt),
      iv: toB64(iv),
      ciphertext: toB64(new Uint8Array(ct))
    };
  }
  function isEncryptedEnvelope(obj) {
    return !!(obj && typeof obj === "object" && obj.format === "gpe_enc_v1" && obj.alg === "AES-GCM" && obj.salt && obj.iv && obj.ciphertext);
  }
  async function decryptPayload(envelope, passphrase) {
    if (!isEncryptedEnvelope(envelope)) throw new Error("不是有效的加密同步格式");
    if (!passphrase || !String(passphrase).trim()) throw new Error("请填入加密同步口令以解密云端数据");
    const c = getCryptoSubtle();
    const salt = fromB64(envelope.salt);
    const iv = fromB64(envelope.iv);
    const ct = fromB64(envelope.ciphertext);
    const key = await deriveAesKey(String(passphrase), salt, envelope.iter || PBKDF2_ITER);
    try {
      const pt = await c.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
      return JSON.parse(new TextDecoder().decode(pt));
    } catch (e) {
      throw new Error("解密失败：同步口令不正确或云端密文已损坏");
    }
  }

  window.v4Crypto = { encryptPayload, decryptPayload, isEncryptedEnvelope };

  function showMigrateWarn(oldGistId) {
    const el = document.getElementById("v4GistMigrateWarn");
    if (!el) return;
    if (!oldGistId) { el.style.display = "none"; el.textContent = ""; return; }
    el.style.display = "block";
    el.innerHTML = `已将旧版未加密进度安全迁移至新的 AES-GCM 加密 Gist。由于 GitHub Gist 会保留历史明文版本，请前往 <a href="https://gist.github.com/${encodeURIComponent(oldGistId)}" target="_blank" rel="noopener" style="color:#B45309;text-decoration:underline;font-weight:600;">旧 Gist（${oldGistId}）</a> 手动删除旧记录，并点击 <button type="button" class="btn" style="padding:2px 8px;font-size:11px;margin-left:4px;" onclick="localStorage.removeItem('gpe_gist_legacy_old_id');document.getElementById('v4GistMigrateWarn').style.display='none';">我已删除</button>`;
  }

  function setStatus(msg, isErr) {
    const el = document.getElementById("v4GistStatus");
    if (el) {
      el.textContent = msg;
      el.style.color = isErr ? "var(--danger)" : "var(--emerald)";
    }
    const qbtn = document.getElementById("btnQuickCloudSync");
    if (qbtn) {
      const hasTok = !!(localStorage.getItem(K_TOKEN) || "").trim();
      qbtn.style.display = hasTok ? "inline-flex" : "none";
      if (!isErr && msg.includes("已同步")) {
        const tm = new Date().toTimeString().slice(0, 5);
        qbtn.textContent = "已加密同步 " + tm;
      }
    }
  }

  function shouldSyncEmail() {
    const el = document.getElementById("v4GistSyncEmail");
    if (el) return !!el.checked;
    return localStorage.getItem(K_SYNC_EMAIL) === "1";
  }

  function buildPayload(includeEmailOpt) {
    const includeEmail = typeof includeEmailOpt === "boolean" ? includeEmailOpt : shouldSyncEmail();
    const v3Obj = {
      activity: V3.load(K_ACT, {}),
      placement: V3.load(K_PLACE, []),
      speakingHistory: V3.load(K_SPKHIST, []),
      targetDate: localStorage.getItem(K_TARGET) || ""
    };
    if (includeEmail) {
      v3Obj.emailDrafts = V3.load(K_EMAIL, {});
    }
    return {
      version: typeof APP_VERSION !== "undefined" ? APP_VERSION : "4.7.0",
      updatedAt: new Date().toISOString(),
      doneEps: Array.isArray(state.doneEps) ? [...new Set(state.doneEps)] : [],
      srsStore: typeof srsStore === "object" && srsStore ? srsStore : {},
      v3: v3Obj
    };
  }
  window.v4BuildGistPayload = buildPayload;

  function mergePayloads(localP, remoteP, includeEmail) {
    if (!remoteP || typeof remoteP !== "object") return localP;
    const doneEps = [...new Set([...(localP.doneEps || []), ...(remoteP.doneEps || [])])].sort();

    // Merge FSRS cards: prefer whichever has newer last_review or more reps
    const srs = { ...(remoteP.srsStore || {}) };
    for (const [k, lv] of Object.entries(localP.srsStore || {})) {
      const rv = srs[k];
      if (!rv) { srs[k] = lv; continue; }
      const lt = new Date(lv.last_review || 0).getTime();
      const rt = new Date(rv.last_review || 0).getTime();
      if (lt > rt || (lt === rt && (lv.reps || 0) >= (rv.reps || 0))) srs[k] = lv;
    }

    // Merge daily activity: per day, per metric take max
    const la = (localP.v3 && localP.v3.activity) || {};
    const ra = (remoteP.v3 && remoteP.v3.activity) || {};
    const act = {};
    for (const day of new Set([...Object.keys(la), ...Object.keys(ra)])) {
      const ld = la[day] || {}, rd = ra[day] || {};
      const m = {};
      for (const mk of new Set([...Object.keys(ld), ...Object.keys(rd)])) {
        m[mk] = Math.max(Number(ld[mk] || 0), Number(rd[mk] || 0));
      }
      act[day] = m;
    }

    // Merge speaking history & placement history deduplicated by timestamp
    const dedupArr = (a, b, cap) => {
      const map = new Map();
      [...(b || []), ...(a || [])].forEach(it => {
        const key = it && (it.t || JSON.stringify(it));
        if (key) map.set(key, it);
      });
      return [...map.values()].sort((x, y) => (x.t || 0) - (y.t || 0)).slice(-cap);
    };

    const speakingHistory = dedupArr(localP.v3 && localP.v3.speakingHistory, remoteP.v3 && remoteP.v3.speakingHistory, 200);
    const placement = dedupArr(localP.v3 && localP.v3.placement, remoteP.v3 && remoteP.v3.placement, 50);
    const targetDate = (localP.v3 && localP.v3.targetDate) || (remoteP.v3 && remoteP.v3.targetDate) || "";

    const v3Merged = { activity: act, placement, speakingHistory, targetDate };
    if (includeEmail) {
      const le = (localP.v3 && localP.v3.emailDrafts) || {};
      const re = (remoteP.v3 && remoteP.v3.emailDrafts) || {};
      const emailDrafts = { ...re };
      for (const [k, v] of Object.entries(le)) {
        if (!emailDrafts[k] || String(v || "").length >= String(emailDrafts[k] || "").length) {
          emailDrafts[k] = v;
        }
      }
      v3Merged.emailDrafts = emailDrafts;
    }

    return {
      version: localP.version,
      updatedAt: new Date().toISOString(),
      doneEps,
      srsStore: srs,
      v3: v3Merged
    };
  }

  function applyPayload(p, includeEmail) {
    if (!p || typeof p !== "object") return;
    if (Array.isArray(p.doneEps)) {
      state.doneEps = [...new Set(p.doneEps)];
      localStorage.setItem("gpe_done_eps_v12", JSON.stringify(state.doneEps));
    }
    if (p.srsStore && typeof p.srsStore === "object") {
      Object.keys(srsStore).forEach(k => delete srsStore[k]);
      Object.assign(srsStore, p.srsStore);
      localStorage.setItem(SRS_STORAGE_KEY, JSON.stringify(srsStore));
    }
    if (p.v3) {
      V3.store(K_ACT, p.v3.activity || {});
      V3.store(K_PLACE, p.v3.placement || []);
      if (includeEmail && p.v3.emailDrafts && typeof p.v3.emailDrafts === "object") {
        V3.store(K_EMAIL, p.v3.emailDrafts);
      }
      V3.store(K_SPKHIST, p.v3.speakingHistory || []);
      if (p.v3.targetDate) localStorage.setItem(K_TARGET, p.v3.targetDate);
    }
    try { updateProgress(); } catch (e) {}
    try { v3RenderToday(); } catch (e) {}
    try { renderSrsView(); } catch (e) {}
    try { renderEpisodesGrid(); } catch (e) {}
  }

  async function ghReq(url, token, opts) {
    const resp = await fetch(url, {
      ...(opts || {}),
      headers: {
        "Accept": "application/vnd.github+json",
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json",
        ...((opts && opts.headers) || {})
      }
    });
    if (!resp.ok) {
      const txt = await resp.text().catch(() => "");
      throw new Error(`GitHub API ${resp.status}: ${txt.slice(0, 120)}`);
    }
    return resp.json();
  }

  async function createEncryptedGist(token, encryptedEnvelope) {
    const created = await ghReq("https://api.github.com/gists", token, {
      method: "POST",
      body: JSON.stringify({
        description: "Global Procurement English - Encrypted Progress Cloud Sync (AES-GCM)",
        public: false,
        files: { [ENC_GIST_FILE]: { content: JSON.stringify(encryptedEnvelope, null, 2) } }
      })
    });
    localStorage.setItem(K_GIST_ID, created.id);
    const idEl = document.getElementById("v4GistId");
    if (idEl) idEl.value = created.id;
    return created.id;
  }

  async function findOrCreateGist(token, existingId, initialEnvelope) {
    if (existingId) return { id: existingId, isLegacyOnly: false };
    const list = await ghReq("https://api.github.com/gists?per_page=30", token);
    if (Array.isArray(list)) {
      const encFound = list.find(g => g.files && g.files[ENC_GIST_FILE]);
      if (encFound && encFound.id) {
        localStorage.setItem(K_GIST_ID, encFound.id);
        const idEl = document.getElementById("v4GistId");
        if (idEl) idEl.value = encFound.id;
        return { id: encFound.id, isLegacyOnly: false };
      }
      const legFound = list.find(g => g.files && g.files[LEGACY_GIST_FILE]);
      if (legFound && legFound.id) {
        return { id: legFound.id, isLegacyOnly: true };
      }
    }
    const newId = await createEncryptedGist(token, initialEnvelope);
    return { id: newId, isLegacyOnly: false };
  }

  window.v4GistSync = async function(mode = "merge", silent = false) {
    if (syncInFlight) return;
    const tokEl = document.getElementById("v4GistToken");
    const passEl = document.getElementById("v4GistPassphrase");
    const idEl = document.getElementById("v4GistId");
    const autoEl = document.getElementById("v4GistAuto");
    const emailEl = document.getElementById("v4GistSyncEmail");

    const token = (tokEl && tokEl.value.trim()) || (localStorage.getItem(K_TOKEN) || "").trim();
    const passphrase = (passEl && passEl.value) || (localStorage.getItem(K_PASS) || "");
    let gistId = (idEl && idEl.value.trim()) || (localStorage.getItem(K_GIST_ID) || "").trim();
    if (autoEl) localStorage.setItem(K_AUTO, autoEl.checked ? "1" : "0");
    if (emailEl) localStorage.setItem(K_SYNC_EMAIL, emailEl.checked ? "1" : "0");
    const includeEmail = shouldSyncEmail();

    if (!token) {
      if (!silent) setStatus("请先填入带 gist 权限的 GitHub Token", true);
      return;
    }
    if (!passphrase.trim()) {
      if (!silent) setStatus("请先设置「加密同步口令」再同步（本地 AES-GCM 加密，口令不会上传）", true);
      return;
    }
    localStorage.setItem(K_TOKEN, token);
    localStorage.setItem(K_PASS, passphrase);
    if (gistId) localStorage.setItem(K_GIST_ID, gistId);

    syncInFlight = true;
    if (!silent) setStatus("正在本地加密并连接 GitHub 云端同步…", false);
    try {
      const localP = buildPayload(includeEmail);
      const initialEnv = await encryptPayload(localP, passphrase);
      const found = await findOrCreateGist(token, gistId, initialEnv);
      gistId = found.id;

      let finalPayload = localP;
      let migratedFromLegacyId = null;

      if (mode === "pull" || mode === "merge") {
        const remoteGist = await ghReq(`https://api.github.com/gists/${gistId}`, token);
        const encObj = remoteGist && remoteGist.files && remoteGist.files[ENC_GIST_FILE];
        const legObj = remoteGist && remoteGist.files && remoteGist.files[LEGACY_GIST_FILE];
        const rawContent = (encObj && encObj.content) || (legObj && legObj.content) || "";
        if (rawContent) {
          const parsed = JSON.parse(rawContent);
          let remoteP;
          if (isEncryptedEnvelope(parsed)) {
            remoteP = await decryptPayload(parsed, passphrase);
          } else {
            // Legacy unencrypted Gist detected -> migrate seamlessly and prompt user to delete old Gist
            remoteP = parsed;
            migratedFromLegacyId = gistId;
          }
          finalPayload = mode === "pull" ? remoteP : mergePayloads(localP, remoteP, includeEmail);
          applyPayload(finalPayload, includeEmail);
        }
      }

      if (mode === "push" || mode === "merge") {
        const encToUpload = await encryptPayload(finalPayload, passphrase);
        if (migratedFromLegacyId) {
          // Create a fresh encrypted Gist so user can safely delete the legacy Gist and its plaintext revision history
          gistId = await createEncryptedGist(token, encToUpload);
          localStorage.setItem(K_LEGACY_WARN, migratedFromLegacyId);
          showMigrateWarn(migratedFromLegacyId);
        } else {
          await ghReq(`https://api.github.com/gists/${gistId}`, token, {
            method: "PATCH",
            body: JSON.stringify({
              files: { [ENC_GIST_FILE]: { content: JSON.stringify(encToUpload, null, 2) } }
            })
          });
        }
      }
      const nowStr = new Date().toLocaleTimeString("zh-CN", { hour12: false });
      localStorage.setItem(K_LAST, nowStr);
      const actionLabel = mode === "pull" ? "已解密拉取" : (mode === "push" ? "已加密覆盖云端" : "已加密同步");
      const emailTag = includeEmail ? "含邮件草稿" : "不含邮件草稿";
      setStatus(`${actionLabel}（${nowStr} · ${finalPayload.doneEps.length}/40 集 · ${Object.keys(finalPayload.srsStore || {}).length} 张词卡 · ${emailTag}）`, false);
      if (!silent && typeof v3Toast === "function") {
        v3Toast(migratedFromLegacyId ? "已迁移至 AES-GCM 加密 Gist，请手动删除旧未加密 Gist" : "云端进度已加密同步完成");
      }
    } catch (e) {
      console.warn("Gist sync failed:", e);
      if (!silent) setStatus("同步失败：" + e.message, true);
    } finally {
      syncInFlight = false;
    }
  };

  function scheduleAutoSync() {
    if (localStorage.getItem(K_AUTO) === "0") return;
    if (!(localStorage.getItem(K_TOKEN) || "").trim()) return;
    if (!(localStorage.getItem(K_PASS) || "").trim()) return;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => { v4GistSync("merge", true); }, 10000);
  }

  // Hydrate saved Gist settings
  const tok = localStorage.getItem(K_TOKEN) || "";
  const pass = localStorage.getItem(K_PASS) || "";
  const gid = localStorage.getItem(K_GIST_ID) || "";
  const auto = localStorage.getItem(K_AUTO) !== "0";
  const syncEmail = localStorage.getItem(K_SYNC_EMAIL) === "1";
  const last = localStorage.getItem(K_LAST) || "";
  const oldWarnId = localStorage.getItem(K_LEGACY_WARN) || "";
  const tokEl = document.getElementById("v4GistToken"); if (tokEl) tokEl.value = tok;
  const passEl = document.getElementById("v4GistPassphrase"); if (passEl) passEl.value = pass;
  const idEl = document.getElementById("v4GistId"); if (idEl) idEl.value = gid;
  const autoEl = document.getElementById("v4GistAuto"); if (autoEl) autoEl.checked = auto;
  const emailEl = document.getElementById("v4GistSyncEmail"); if (emailEl) emailEl.checked = syncEmail;
  if (oldWarnId) showMigrateWarn(oldWarnId);
  if (tok && pass) {
    setStatus(last ? `已配置加密自动云同步（上次同步 ${last}）` : "已配置加密自动云同步", false);
    if (auto) setTimeout(() => v4GistSync("merge", true), 1800);
  } else if (tok && !pass) {
    setStatus("检测到已填 GitHub Token，请补充「加密同步口令」以启用 AES-GCM 加密同步", true);
  }

  // Hook study mutations for automatic background cloud sync
  ["v3Log", "saveSrsStore", "rateFsrsCard"].forEach(fn => {
    const orig = window[fn];
    if (typeof orig === "function") {
      window[fn] = function() {
        const ret = orig.apply(this, arguments);
        scheduleAutoSync();
        return ret;
      };
    }
  });
  document.getElementById("btnMarkDone")?.addEventListener("click", scheduleAutoSync);
})();

/* ==========================================================================
   v4.5.0 Commute Season Loop (S1-S4 Auto-Advance + Loop + MediaSession + WakeLock)
   ========================================================================== */
(function initV4CommuteMode() {
  const K_COMMUTE = "gpe_commute_mode";
  const SEASON_EPS = {
    S1: ["EP01","EP02","EP03","EP04","EP05","EP06","EP07","EP08","EP09","EP10"],
    S2: ["EP11","EP12","EP13","EP14","EP15","EP16","EP17","EP18","EP19","EP20"],
    S3: ["EP21","EP22","EP23","EP24","EP25","EP26","EP27","EP28","EP29","EP30"],
    S4: ["EP31","EP32","EP33","EP34","EP35","EP36","EP37","EP38","EP39","EP40"]
  };
  let commuteOn = localStorage.getItem(K_COMMUTE) === "1";
  let wakeLockObj = null;

  function epToSeason(epId) {
    for (const [s, arr] of Object.entries(SEASON_EPS)) {
      if (arr.includes(epId)) return s;
    }
    return "S1";
  }

  function renderCommuteUI() {
    const bar = document.getElementById("commuteBar");
    const btn = document.getElementById("btnCommuteMode");
    const curS = epToSeason((typeof state !== "undefined" && state.epId) || "EP01");
    if (bar) bar.classList.toggle("commute-on", commuteOn);
    if (btn) {
      btn.classList.toggle("on", commuteOn);
      btn.textContent = commuteOn ? `通勤连播：${curS} 循环` : "通勤连播：关";
    }
    document.querySelectorAll("#commuteSeasonGroup .commute-s-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.season === curS);
    });
  }

  async function syncWakeLock(want) {
    try {
      if (want && "wakeLock" in navigator && !wakeLockObj) {
        wakeLockObj = await navigator.wakeLock.request("screen");
        wakeLockObj.addEventListener("release", () => { wakeLockObj = null; });
      } else if (!want && wakeLockObj) {
        await wakeLockObj.release();
        wakeLockObj = null;
      }
    } catch (e) {}
  }

  function updateMediaSession() {
    if (!("mediaSession" in navigator) || typeof state === "undefined") return;
    try {
      const epMeta = (typeof EPISODES_CATALOG !== "undefined" ? EPISODES_CATALOG.find(e => e.id === state.epId) : null) || {};
      const curS = epToSeason(state.epId || "EP01");
      const lines = (state.script && state.script.dialogue) || [];
      const line = lines[state.lineIdx] || {};
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `${state.epId || "EP01"} · ${epMeta.title || "全球采购英语"}`,
        artist: `${line.speaker || "Alex"} (${curS} 通勤连播)`,
        album: epMeta.season || "Global Procurement English"
      });
      navigator.mediaSession.playbackState = state.isPlaying ? "playing" : "paused";
    } catch (e) {}
  }

  async function jumpSeasonEpisode(delta) {
    const curEp = (typeof state !== "undefined" && state.epId) || "EP01";
    const s = epToSeason(curEp);
    const list = SEASON_EPS[s];
    const idx = Math.max(0, list.indexOf(curEp));
    const nextEp = list[(idx + delta + list.length) % list.length];
    pausePlayback();
    await window.selectEpisode(nextEp);
    state.lineIdx = 0;
    renderCommuteUI();
    state.timer = setTimeout(() => {
      startPlayback();
      updateMediaSession();
    }, 600);
    if (typeof v3Toast === "function") v3Toast(`通勤连播 · ${s} 循环：切换至 ${nextEp}`);
  }

  if ("mediaSession" in navigator) {
    try {
      navigator.mediaSession.setActionHandler("play", () => { if (!state.isPlaying) startPlayback(); });
      navigator.mediaSession.setActionHandler("pause", () => { if (state.isPlaying) pausePlayback(); });
      navigator.mediaSession.setActionHandler("nexttrack", () => { jumpSeasonEpisode(1); });
      navigator.mediaSession.setActionHandler("previoustrack", () => { jumpSeasonEpisode(-1); });
    } catch (e) {}
  }

  // Override onEpisodeCompleted so Commute Mode seamlessly loops inside the current season
  const origComplete = window.onEpisodeCompleted;
  window.onEpisodeCompleted = function() {
    if (commuteOn) {
      jumpSeasonEpisode(1);
      return;
    }
    if (typeof origComplete === "function") return origComplete.apply(this, arguments);
  };

  // Keep UI & WakeLock synced on play/pause/episode change
  const origStart2 = window.startPlayback;
  if (typeof origStart2 === "function") {
    window.startPlayback = function() {
      const r = origStart2.apply(this, arguments);
      if (commuteOn) syncWakeLock(true);
      updateMediaSession();
      renderCommuteUI();
      return r;
    };
  }
  const origPause2 = window.pausePlayback;
  if (typeof origPause2 === "function") {
    window.pausePlayback = function() {
      const r = origPause2.apply(this, arguments);
      syncWakeLock(false);
      updateMediaSession();
      return r;
    };
  }
  const origSelect2 = window.selectEpisode;
  if (typeof origSelect2 === "function") {
    window.selectEpisode = async function() {
      const r = await origSelect2.apply(this, arguments);
      renderCommuteUI();
      updateMediaSession();
      return r;
    };
  }

  document.getElementById("btnCommuteMode")?.addEventListener("click", () => {
    commuteOn = !commuteOn;
    localStorage.setItem(K_COMMUTE, commuteOn ? "1" : "0");
    renderCommuteUI();
    const curS = epToSeason((typeof state !== "undefined" && state.epId) || "EP01");
    if (commuteOn) {
      if (typeof v3Toast === "function") v3Toast(`已开启通勤连播：${curS}（${SEASON_EPS[curS][0]}–${SEASON_EPS[curS][9]}）自动循环`);
      if (!state.isPlaying) startPlayback();
      else syncWakeLock(true);
    } else {
      syncWakeLock(false);
      if (typeof v3Toast === "function") v3Toast("已关闭通勤连播（播完将进入复盘测试）");
    }
  });

  document.getElementById("commuteSeasonGroup")?.addEventListener("click", async (e) => {
    const b = e.target.closest(".commute-s-btn");
    if (!b) return;
    const targetS = b.dataset.season;
    if (!SEASON_EPS[targetS]) return;
    commuteOn = true;
    localStorage.setItem(K_COMMUTE, "1");
    const curS = epToSeason((typeof state !== "undefined" && state.epId) || "EP01");
    if (curS !== targetS) {
      pausePlayback();
      await window.selectEpisode(SEASON_EPS[targetS][0]);
      state.lineIdx = 0;
    }
    renderCommuteUI();
    if (!state.isPlaying) startPlayback();
    else syncWakeLock(true);
    if (typeof v3Toast === "function") v3Toast(`开始通勤连播 ${targetS}（${SEASON_EPS[targetS][0]}–${SEASON_EPS[targetS][9]} 循环）`);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && commuteOn && typeof state !== "undefined" && state.isPlaying) {
      syncWakeLock(true);
    }
  });

  renderCommuteUI();
})();
