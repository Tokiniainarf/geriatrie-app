/* Index de révision. Chaque code CIS pointe vers un exemple de présentation.
   Aucune dose de classe ni conversion automatique entre formes ou indications. */
window.Medicaments=(()=>{
 const {esc:e,gloss:g,normal}=Pocket;
 const simplify=t=>normal(t).replace(/[^a-z0-9]+/g,' ').trim();
 const db='https://base-donnees-publique.medicaments.gouv.fr/medicament/';
 const records=[];
 function add(family,text){
   for(const line of text.trim().split('\n')){
     const [dci,brand,id,use,risk,watch]=line.split('|');
     if(!watch||!/^\d{8}$/.test(id))throw Error('Fiche incomplète · '+dci);
     records.push({dci,brand,family,url:db+id+'/extrait',use,risk,watch});
   }
 }
 add('Douleur',`
Paracétamol|Doliprane|67119691|Douleur ou fièvre|Atteinte hépatique par cumul des prises.|Additionner toutes les sources, y compris les associations. Vérifier poids, nutrition, foie et fonction rénale.
Tramadol|Biodalgic|68106394|Douleur nécessitant un opioïde|Somnolence, chute, confusion, convulsions.|Revoir la fonction rénale, les autres sédatifs et le risque sérotoninergique avec les antidépresseurs.
Morphine|Actiskenan|62417470|Douleur intense · exemple de forme orale à libération immédiate|Dépression respiratoire, somnolence, constipation.|Contrôler douleur, vigilance, respiration, transit et fonction rénale. La voie et la forme changent la posologie.
`);
 add('Cœur et tension',`
Amlodipine|Amlor|63458349|Hypertension ou angor|Œdèmes des chevilles, vertiges.|Dater les œdèmes, examiner les autres causes et vérifier la pression au lever.
Ramipril|Ramipril Cristers Pharma|69846102|IEC · hypertension ou indication cardiaque|Hypotension, hyperkaliémie, dégradation de la fonction rénale.|Contrôler pression, potassium, créatinine et hydratation. Rechercher la prise d’AINS.
Bisoprolol|Bisoprolol Sandoz|69849486|Bêtabloquant · indication cardiovasculaire à préciser|Bradycardie, hypotension, fatigue.|Relever le pouls et la pression. Revoir les autres médicaments qui ralentissent le cœur.
Hydrochlorothiazide|Esidrex|66153192|Diurétique thiazidique|Hyponatrémie, hypokaliémie, hypotension orthostatique.|Contrôler sodium, potassium, rein et pression au lever.
Furosémide|Lasilix|65606743|Diurétique de l’anse · surcharge hydrosodée|Déshydratation, baisse du sodium ou du potassium.|Suivre poids, tension, diurèse, ionogramme et fonction rénale.
Spironolactone|Aldactone|64565845|Diurétique épargneur de potassium|Hyperkaliémie, particulièrement en cas d’atteinte rénale.|Vérifier kaliémie, créatinine, suppléments de potassium et autres traitements hyperkaliémiants.
Indapamide|Indapamide Sandoz LP|63140802|Hypertension · diurétique apparenté aux thiazidiques|Baisse du sodium ou du potassium, hypotension.|Contrôler ionogramme, fonction rénale et symptômes au lever.
Digoxine|Digoxine Nativelle|67681303|Certaines indications cardiaques, dont le contrôle de fréquence|Marge thérapeutique étroite. Nausées, troubles visuels ou du rythme.|Vérifier ECG, rein, potassium, interactions et indication d’une digoxinémie.
Amiodarone|Cordarone|64408662|Troubles du rythme · exemple de forme orale|Bradycardie, anomalies thyroïdiennes, hépatiques et pulmonaires.|Vérifier ECG, thyroïde, foie, symptômes respiratoires et interactions, dont AVK et digoxine.
Trinitrine|Natispray|67377186|Angor · forme sublinguale|Chute tensionnelle, malaise.|Vérifier la pression et les contre-indications, en particulier la prise d’un inhibiteur de la phosphodiestérase de type 5.
Atorvastatine|Tahor|67143532|Hypolipémiant · statine|Douleurs ou faiblesse musculaires.|Revoir les interactions. Explorer une atteinte musculaire ou hépatique si signes évocateurs.
Rosuvastatine|Crestor|69414886|Hypolipémiant · statine|Toxicité musculaire.|Vérifier fonction rénale, interactions et apparition de douleurs musculaires.
`);
 add('Diabète et métabolisme',`
Metformine|Metformine Sandoz|61073372|Diabète de type 2|Troubles digestifs. Risque rare d’acidose lactique en cas d’accumulation.|Vérifier fonction rénale, déshydratation et maladie aiguë. Anticiper la conduite prévue au RCP pour le contraste iodé.
Gliclazide|Diamicron|68831670|Diabète de type 2 · sulfamide hypoglycémiant|Hypoglycémie parfois prolongée, surtout si repas sautés.|Vérifier horaires, apports, fonction rénale et glycémies.
Sitagliptine|Sitagliptine GNR|62166299|Diabète de type 2 · inhibiteur de DPP-4|Adaptation à la fonction rénale. Risque d’hypoglycémie en association avec insuline ou sulfamide.|Revoir fonction rénale, glycémies et autres antidiabétiques.
Insuline glargine|Lantus|61404477|Insuline basale|Hypoglycémie et confusion entre stylos.|Contrôler type d’insuline, concentration, unités, technique, horaires et glycémies.
Insuline humaine rapide|Actrapid|62809126|Insuline à action rapide|Hypoglycémie. Erreur de produit ou d’unité.|Vérifier prescription, concentration, glycémies, horaires et prise alimentaire selon le schéma.
Dapagliflozine|Forxiga|67456363|Gliflozine · indication diabétique, cardiaque ou rénale|Déplétion hydrique, infections génitales, acidocétose parfois sans hyperglycémie marquée.|Vérifier état d’hydratation, rein et conduite en cas de maladie aiguë ou de chirurgie.
Empagliflozine|Jardiance|69963066|Gliflozine · vérifier la présentation selon l’indication|Hypovolémie, infections génitales, acidocétose.|Vérifier hydratation, rein et conduite en cas de jeûne ou de maladie aiguë.
Lévothyroxine|Levothyrox|65143010|Substitution thyroïdienne|Palpitations et perte de poids en cas de surdosage.|Revoir TSH, modalités de prise et interactions avec le fer ou le calcium.
`);
 add('Anticoagulants et antiagrégants',`
Apixaban|Eliquis|61902218|Anticoagulant oral direct · inhibiteur du facteur Xa|Saignement. Les règles de dose changent avec l’indication.|Préciser indication, phase du traitement, âge, poids, fonction rénale, dernière prise et interactions.
Rivaroxaban|Xarelto|67071218|Anticoagulant oral direct · inhibiteur du facteur Xa|Hémorragie et erreur de schéma selon l’indication.|Vérifier fonction rénale, interactions et conditions de prise avec les aliments selon le dosage.
Warfarine|Coumadine|64631925|Anticoagulant oral · AVK|Saignement ou anticoagulation insuffisante.|Vérifier cible et dernier INR, alimentation, prises et tout traitement introduit ou arrêté.
Héparine sodique|Héparine Choay|65476933|Héparine non fractionnée|Saignement, thrombopénie induite par l’héparine.|Contrôler voie, concentration, plaquettes et surveillance biologique adaptée au protocole.
Énoxaparine|Lovenox|67010731|Héparine de bas poids moléculaire|Saignement et accumulation en cas d’insuffisance rénale.|Distinguer prévention et traitement. Vérifier poids, rein, plaquettes et risque hémorragique.
Acide acétylsalicylique|Kardégic · aspirine|64755969|Antiagrégant plaquettaire dans cette présentation|Saignement notamment digestif.|Vérifier indication, durée, antécédents digestifs, anticoagulants et AINS.
Clopidogrel|Plavix|63564053|Antiagrégant plaquettaire|Saignement. L’oméprazole peut diminuer son activation.|Vérifier l’indication, les associations, la durée et les signes hémorragiques.
Prasugrel|Efient|65916489|Antiagrégant dans certaines prises en charge coronariennes|Risque hémorragique particulièrement important chez la personne âgée.|Vérifier âge, poids et antécédent d’AVC ou d’accident ischémique transitoire avant toute décision spécialisée.
`);
 add('Anti-infectieux',`
Amoxicilline|Clamoxyl|64539416|Pénicilline · infection bactérienne sensible|Allergie, diarrhée, accumulation en cas d’insuffisance rénale.|Documenter le foyer, les allergies, les prélèvements et la fonction rénale.
Amoxicilline + acide clavulanique|Augmentin|66053338|Pénicilline et inhibiteur de bêta-lactamase|Diarrhée, allergie, atteinte hépatique.|Préciser foyer, rein, présentation et date de réévaluation.
Ceftriaxone|Ceftriaxone Almus|62676989|Céphalosporine injectable|Allergie, diarrhée, risque d’incompatibilité avec les solutions calciques.|Vérifier le foyer, les cultures, la voie et les compatibilités de perfusion.
Nitrofurantoïne|Furadantine|62013296|Certaines cystites documentées|Atteintes pulmonaires ou hépatiques parfois graves.|Contrôler indication, fonction rénale, durée et antécédents d’exposition.
Ciprofloxacine|Ciflox|65636245|Fluoroquinolone · indications restreintes|Tendinopathie, troubles neurologiques et du rythme.|Vérifier alternatives, rein, corticoïdes associés et apparition d’une douleur tendineuse.
Vancomycine|Vancomycine MIP|68624821|Glycopeptide · présentation pour perfusion|Néphrotoxicité et réactions liées à la perfusion.|Vérifier fonction rénale, cultures et suivi des concentrations selon le protocole.
`);
 add('Respiration et corticoïdes',`
Prednisone|Cortancyl|62390849|Corticoïde systémique|Hyperglycémie, risque infectieux, fragilité osseuse.|Préciser durée, modalités de réduction, glycémie et prévention des complications.
Hydrocortisone|Hydrocortisone Roussel|64124103|Substitution surrénalienne · présentation orale|Une interruption inadaptée peut entraîner une décompensation.|Vérifier l’indication et les consignes individualisées en cas de maladie aiguë.
Dexaméthasone|Dexaméthasone KRKA|62350477|Corticoïde à action prolongée|Hyperglycémie, infection, troubles du sommeil ou de l’humeur.|Contrôler indication, durée, glycémies et tolérance neuropsychique.
Salbutamol|Ventoline|64245247|Bronchodilatateur de courte durée d’action|Tremblements, tachycardie, hypokaliémie.|Vérifier dispositif, technique, fréquence des prises et réponse respiratoire.
Tiotropium|Spiriva|60363967|Bronchodilatateur anticholinergique de longue durée|Sécheresse buccale, rétention urinaire.|Vérifier technique d’inhalation, symptômes urinaires et exposition oculaire.
Budésonide + formotérol|Symbicort|67916395|Corticoïde inhalé et bronchodilatateur|Candidose buccale, dysphonie, tremblements.|Revoir dispositif, schéma prescrit et rinçage buccal après les prises d’entretien.
`);
 add('Neurologie',`
Lévétiracétam|Keppra|61678485|Antiépileptique|Somnolence, irritabilité et troubles du comportement.|Vérifier fonction rénale et évolution du comportement avec les proches.
Valproate de sodium|Dépakine|60184188|Antiépileptique|Somnolence, thrombopénie et atteinte hépatique.|Vérifier indication, restrictions de prescription, bilan hépatique et numération.
Lévodopa + carbidopa|Sinemet|60092590|Maladie de Parkinson|Fluctuations motrices, hypotension, hallucinations.|Vérifier les deux composants, la forme, les horaires exacts et l’effet entre les prises.
Lévodopa + bensérazide|Modopar|66384181|Maladie de Parkinson|Mouvements anormaux, hypotension ou confusion.|Vérifier la forme et les horaires. Cette association contient du bensérazide.
Pramipexole|Sifrol|67432729|Agoniste dopaminergique|Somnolence soudaine, hallucinations ou troubles du contrôle des impulsions.|Vérifier fonction rénale, pression au lever et changements de comportement.
`);
 add('Digestif',`
Macrogol 4000|Forlax|69298346|Laxatif osmotique|Diarrhée et déshydratation.|Rechercher la cause de la constipation et surveiller transit et hydratation.
Lactulose|Duphalac|60155329|Laxatif osmotique|Ballonnement ou diarrhée.|Préciser indication, transit et tolérance digestive.
Bisacodyl|Dulcolax|64835956|Laxatif stimulant|Crampes, diarrhée et pertes hydroélectrolytiques.|Vérifier voie, durée et absence de signe d’occlusion.
Docusate de sodium|Norgalax|69281980|Laxatif par voie rectale pour cette présentation|Irritation locale.|Vérifier cause, état local et contre-indications à la voie rectale.
Oméprazole|Mopral|69792010|Inhibiteur de la pompe à protons|Interactions dont clopidogrel. Risque d’hypomagnésémie en traitement prolongé.|Réévaluer indication et durée puis vérifier les associations.
Pantoprazole|Inipomp|67560860|Inhibiteur de la pompe à protons|Risque d’hypomagnésémie en traitement prolongé.|Rechercher une indication persistante et revoir la durée.
Butylbromure de scopolamine|Scoburen|69588545|Antispasmodique anticholinergique|Rétention urinaire, tachycardie et sécheresse buccale.|Distinguer le butylbromure des autres formes de scopolamine. Vérifier le transit et les mictions.
`);
 add('Os et articulations',`
Alendronate|Fosamax|62158815|Bisphosphonate oral|Irritation de l’œsophage.|Vérifier fonction rénale, déglutition et capacité à respecter la prise à jeun et la position verticale.
Acide zolédronique|Aclasta|67306342|Bisphosphonate en perfusion|Atteinte rénale et hypocalcémie.|Contrôler fonction rénale, hydratation, calcémie et état buccodentaire.
Dénosumab|Prolia|64256891|Traitement antirésorptif|Hypocalcémie et risque de fractures vertébrales à l’arrêt.|Vérifier calcémie, apports et calendrier. Anticiper le relais avant un arrêt.
Calcium + cholécalciférol|Orocal vitamine D3|66056836|Apport de calcium et de vitamine D|Hypercalcémie en cas d’excès.|Faire le total des apports et vérifier rein, calcémie et interactions.
Allopurinol|Zyloric|64148136|Traitement hypouricémiant de fond|Réaction cutanée potentiellement grave.|Vérifier rein, uricémie et interactions. Toute éruption impose un avis médical immédiat.
Colchicine|Colchicine Opocalcium|68066715|Certaines indications inflammatoires dont la goutte|Marge thérapeutique étroite. Diarrhée et vomissements peuvent signaler une toxicité.|Vérifier rapidement rein, foie et interactions, en particulier avec les macrolides.
`);
 add('Urologie',`
Tamsulosine|Josir LP|62145376|Alpha-bloquant · symptômes liés à l’hypertrophie bénigne de la prostate|Vertiges et hypotension orthostatique.|Relever pression au lever, chutes et projet de chirurgie de cataracte.
Mirabégron|Betmiga|61782473|Hyperactivité vésicale|Élévation de la pression artérielle, rétention urinaire.|Vérifier tension, vidange vésicale, fonction rénale et interactions.
Solifénacine|Vesicare|67862887|Antimuscarinique · hyperactivité vésicale|Constipation, rétention urinaire, charge anticholinergique.|Réévaluer cognition, transit, mictions et autres médicaments anticholinergiques.
`);
 add('Urgences et soins surveillés',`
Adrénaline|Adrénaline Aguettant|61072758|Situations d’urgence dont anaphylaxie et arrêt cardiaque|Confusion entre concentrations, voies et indications.|Identifier le contexte exact, vérifier le protocole et la présentation. Surveiller rythme et pression.
Atropine|Atropine sulfate Aguettant|63358772|Certaines bradycardies symptomatiques|Tachycardie et effets anticholinergiques.|Surveiller ECG, pression, vigilance et mictions.
Noradrénaline|Noradrénaline Aguettant|64234749|Vasopresseur en milieu surveillé|Erreur de concentration et extravasation.|Contrôler présentation, accès vasculaire, pression et perfusion périphérique.
Gluconate de calcium|Gluconate de calcium Proamp|68332774|Troubles calciques · forme injectable|Troubles du rythme et extravasation.|Vérifier indication, ECG, calcémie et compatibilités.
Naloxone|Narcan|66883896|Antagoniste des opioïdes|Récidive possible de la dépression respiratoire.|Surveiller respiration et conscience dans la durée.
Midazolam|Midazolam Aguettant|63020895|Benzodiazépine · indication et cadre de surveillance à préciser|Dépression respiratoire et sédation excessive, surtout avec un opioïde.|Définir l’objectif et vérifier environnement, respiration, vigilance et tolérance.
Kétamine|Kétamine Panpharma|62768665|Anesthésie ou analgésie encadrée|Effets cardiovasculaires et manifestations psychiques.|Surveillance spécialisée de la respiration, de la conscience et de l’hémodynamique.
Altéplase|Actilyse|63617876|Thrombolyse en filière spécialisée|Hémorragie majeure.|Vérifier indication, délai, imagerie requise et contre-indications avec l’équipe spécialisée.
Glucose hypertonique|Glucose 30 % Lavoisier|63051200|Hypoglycémie · présentation injectable|Hyperglycémie et extravasation.|Contrôler voie, glycémies répétées et cause de l’épisode.
`);
 const acute=new Set(['Amiodarone','Morphine','Diazépam','Hydrocortisone','Furosémide','Salbutamol','Ceftriaxone','Vancomycine','Amoxicilline + acide clavulanique','Paracétamol','Insuline humaine rapide','Énoxaparine','Ciprofloxacine']);
 const supplements={Morphine:67553944};
 add('Douleur',`
Fentanyl|Durogesic|68108025|Douleur chronique sévère nécessitant un opioïde continu, forme transdermique|Dépression respiratoire. Un patch continue d’agir après son retrait.|Relever le débit en µg/h et l’heure de pose, rechercher un ancien patch et une exposition à la chaleur. Pour un relais, utiliser un protocole validé.
Ibuprofène|Advil|68634000|AINS par voie orale|Hémorragie digestive, atteinte rénale et rétention hydrosodée.|Rechercher automédication, déshydratation, anticoagulant ou association avec un diurétique et un IEC ou un sartan.
Diclofénac|Voltarène|62431527|AINS par voie orale|Atteinte rénale, digestive ou cardiovasculaire.|Rechercher les contre-indications cardiovasculaires et le cumul avec un sartan et un diurétique.
Kétoprofène|Profénid|66771790|AINS par voie orale|Ulcère, saignement et atteinte rénale.|Vérifier fonction rénale, hydratation, anticoagulants et prise d’un autre AINS.
`);
 add('Digestif',`
Ésoméprazole|Inexium|64578892|Inhibiteur de la pompe à protons|En traitement prolongé, risque d’hypomagnésémie.|Rechercher le motif initial, les antécédents digestifs et les médicaments à risque. Réévaluer durée et dose.
`);
 add('Diabète et métabolisme',`
Répaglinide|NovoNorm|63576333|Glinide, insulinosécréteur lié au repas|Hypoglycémie en cas de prise sans repas.|Devant chute ou malaise, vérifier glycémie, horaires et repas effectivement pris. Rechercher une association contre-indiquée au gemfibrozil.
Insuline NPH|Insulatard|69704932|Insuline humaine isophane d’action intermédiaire|Hypoglycémie retardée ou nocturne.|Contrôler le type d’insuline, le dispositif, les apports et les glycémies autour d’un malaise.
`);
 add('Anticoagulants et antiagrégants',`
Fluindione|Préviscan|68133651|AVK réservé en France au renouvellement chez un patient équilibré|Saignements et complications immunoallergiques notamment rénales.|Vérifier INR, signes de saignement, interactions et fonction rénale. Ne pas initier la fluindione.
`);
 add('Anti-infectieux',`
Roxithromycine|Rulid|65393957|Antibiotique macrolide|Allongement du QT. Déséquilibre possible d’un AVK.|Vérifier ECG et autres médicaments allongeant le QT selon le terrain. Renforcer le contrôle de l’INR sous AVK.
Ofloxacine|Oflocet|66484819|Fluoroquinolone à indications restreintes|Tendinopathie et effets neuropsychiatriques dont confusion.|Vérifier l’indication actuelle, la fonction rénale, les corticoïdes associés et la chronologie des symptômes.
Oseltamivir|Tamiflu|63601338|Antiviral de la grippe|Nausées, vomissements et risque de surexposition en cas d’insuffisance rénale.|Distinguer traitement et prophylaxie. Vérifier la clairance rénale et le schéma indiqué dans le RCP.
`);
 add('Cœur et tension',`
Simvastatine|Zocor|67037301|Hypolipémiant de la famille des statines|Myalgies et rhabdomyolyse rare.|Rechercher une interaction et un début récent. Devant des symptômes musculaires, évaluer la gravité et les CK.
Pravastatine|Pravastatine Accord|61650728|Statine|Myalgies, élévation possible des CK.|Vérifier l’indication et la chronologie d’une faiblesse ou d’une douleur musculaire.
Cartéolol|Cartéol LP|69261892|Bêtabloquant en collyre, hypertonie oculaire|Bradycardie ou bronchospasme malgré la voie locale.|Inclure les collyres dans la revue d’ordonnance. Rechercher un bêtabloquant oral associé.
Rilménidine|Hyperium|62174246|Antihypertenseur central|Somnolence, hypotension orthostatique et chute.|Vérifier le pouls, la pression au lever et la fonction rénale. Éviter un arrêt brutal.
Altizide + spironolactone|Aldactazine|69724251|Association d’un thiazidique apparenté et d’un épargneur de potassium|Hyponatrémie et variations de la kaliémie.|Identifier les deux substances, contrôler rein, hydratation, sodium et potassium.
Lisinopril|Zestril|67284159|IEC|Hypotension, toux et hyperkaliémie.|Vérifier pression, fonction rénale et potassium, surtout en cas de déshydratation.
Énalapril|Renitec|68128273|IEC|Hypotension, toux et hyperkaliémie.|Vérifier pression, fonction rénale et potassium, surtout en cas de déshydratation.
Périndopril|Coversyl|68391071|IEC|Hypotension, toux et hyperkaliémie.|Vérifier pression, fonction rénale et potassium, surtout en cas de déshydratation.
Losartan|Cozaar|66928996|Antagoniste des récepteurs de l’angiotensine II|Hypotension, hyperkaliémie ou altération de la fonction rénale.|Contrôler pression, potassium et créatinine. Repérer l’association à un AINS et à un diurétique.
Valsartan|Tareg|61823653|Antagoniste des récepteurs de l’angiotensine II|Hypotension, hyperkaliémie ou altération de la fonction rénale.|Contrôler pression, potassium et créatinine. Repérer l’association à un AINS et à un diurétique.
Irbésartan|Aprovel|67481345|Antagoniste des récepteurs de l’angiotensine II|Hypotension, hyperkaliémie ou altération de la fonction rénale.|Contrôler pression, potassium et créatinine. Repérer l’association à un AINS et à un diurétique.
Lercanidipine|Lercan|60483685|Inhibiteur calcique, forme orale|Œdèmes périphériques, vertiges ou hypotension.|Rechercher une relation temporelle entre le traitement et les symptômes. Mesurer la pression au lever.
Nicardipine|Loxen|65984700|Inhibiteur calcique, forme orale|Œdèmes périphériques, vertiges ou hypotension.|Rechercher une relation temporelle entre le traitement et les symptômes. Mesurer la pression au lever.
Aténolol|Tenormine|65366472|Bêtabloquant|Bradycardie, hypotension et atténuation des signes adrénergiques d’hypoglycémie.|Contrôler pouls, pression et traitements associés, y compris les collyres. Éviter un arrêt brutal.
Propranolol|Propranolol Accord|65135519|Bêtabloquant|Bradycardie, hypotension et atténuation des signes adrénergiques d’hypoglycémie.|Contrôler pouls, pression et traitements associés, y compris les collyres. Éviter un arrêt brutal.
`);
 const classes=['Antipsychotiques','Antidépresseurs','Anxiété','Sommeil','Humeur','Neurologie'];
 const aliases={'Paracétamol':'efferalgan dafalgan paracetamol iv','Morphine':'skénan morphine injectable','Lévodopa + bensérazide':'levodopa benserazide', 'Amoxicilline + acide clavulanique':'amoxicilline clavulanate amox clav','Insuline humaine rapide':'insuline rapide','Insuline glargine':'insuline lente','Warfarine':'AVK','Énoxaparine':'HBPM','Héparine sodique':'HNF','Paroxétine':'ISRS','Fluoxétine':'ISRS','Rispéridone':'neuroleptique','Solifénacine':'anticholinergique','Midazolam':'hypnovel BZD','Gabapentine':'douleur neuropathique','Prégabaline':'douleur neuropathique','Mémantine':'glutamate NMDA','Carbamazépine':'épilepsie','Lamotrigine':'épilepsie'};
 const abbr={Apixaban:'AOD anticoagulants',Rivaroxaban:'AOD anticoagulants',Ramipril:'IEC',Bisoprolol:'bêtabloquant beta bloquant',Amlodipine:'inhibiteur calcique',Furosémide:'diurétiques',Spironolactone:'diurétiques',Hydrochlorothiazide:'diurétiques',Indapamide:'diurétiques'};
 const cautions=[
 ['Warfarine','Amiodarone','Risque de hausse de l’INR et de saignement. Vérifier la surveillance prévue.'],
 ['Digoxine','Amiodarone','Risque de surexposition à la digoxine.'],
 ['Sertraline','Tramadol','Risque de syndrome sérotoninergique.'],
 ['Oméprazole','Clopidogrel','Diminution possible de l’activation du clopidogrel.'],
 ['Ramipril','Spironolactone','Risque d’hyperkaliémie. Vérifier fonction rénale et kaliémie.'],
 ['Ciprofloxacine','Prednisone','Risque accru de lésion tendineuse.'],
 ['Lorazépam','Morphine','Majoration de la sédation et de la dépression respiratoire.'],
 ['Amlodipine','Simvastatine','Exposition accrue à la simvastatine. Vérifier la limite dans le RCP.'],
 ['Metformine','Contraste iodé','Risque d’accumulation en cas d’atteinte rénale. Vérifier le protocole et le RCP avant l’examen.'],
 ['Ramipril','AINS','Risque d’atteinte rénale, surtout en cas de déshydratation.'],
 ['Solifénacine','Donépézil','Effets pharmacologiques potentiellement opposés.'],
 ['Méthotrexate','AINS','Risque de majoration de la toxicité du méthotrexate. Vérifier la dose et la fonction rénale.']
 ];
 let loaded=false,failed=false;
 function index(){
   records.sort((a,b)=>a.dci.localeCompare(b.dci,'fr'));
   for(const m of records){
    m.acute=acute.has(m.dci)||m.family.startsWith('Urgences');
    m.pairs=cautions.filter(([a,b])=>a===m.dci||b===m.dci);
    m.names=simplify([m.dci,m.brand,aliases[m.dci],abbr[m.dci]].join(' '));
    m.keys=simplify([m.names,m.family,m.use,m.risk,m.watch,window.EvcReperes?.keywords('med:'+m.dci)||'',m.pairs.flat().join(' '),m.f<5?'psychotropes':''].join(' '));
   }
 }
 index();
 // Les compléments du module spécialisé sont des données locales, y compris hors connexion.
 const ready=Promise.all([import('./neurogarde/src/armoire.js'),import('./neurogarde/src/paliers.js')]).then(([{cabinet},{dosage}])=>{
   for(const m of cabinet)records.push({key:m.id,dci:m.dci,brand:m.brand,family:classes[m.f],f:m.f,url:m.url,form:m.form,use:dosage[m.id][0],risk:m.risk,watch:dosage[m.id][4],details:dosage[m.id].slice(1,4),warning:m.warn});
   index();loaded=true;
 }).catch(()=>{failed=true});
 const field=(title,text)=>text?`<div><dt>${e(title)}</dt><dd>${g(text)}</dd></div>`:'';
 function body(m){
   const links=m.pairs.map(([a,b,r])=>`<li><b>${e(a)} + ${e(b)}</b> ${g(r)}</li>`).join('');
   return `<article class="drugBody"><dl>${field('Utilisation · exemple',m.use)}${field('Risque à retenir',m.risk)}${field('À vérifier',m.watch)}</dl>
   ${links?`<aside class="noteTrap"><b>Interactions à connaître · exemples</b><ul>${links}</ul></aside>`:''}
   ${m.details?`<details class="readDetail"><summary>Repères de dose pour cette indication</summary><dl>${field('Présentation',m.form)}${field('Départ',m.details[0])}${field('Évolution',m.details[1])}${field('Limites',m.details[2])}${field('Précautions',m.warning)}</dl></details>`:''}
   ${m.dci==='Morphine'?'<a class="rxLink" href="neurogarde/index.html#morphine">Visualiser la titration de la morphine →</a>':m.key?`<a class="rxLink" href="neurogarde/index.html#posologie:${m.key}">Travailler la posologie de ${e(m.brand)} →</a>`:''}
   ${window.EvcReperes?.medLinks(m.dci)||''}
   <div class="drugLink"><span>Vérifier la forme, l’indication et la dose pour le patient dans le RCP de la spécialité.</span>
   <a target="_blank" rel="noopener" href="${e(m.url)}">${supplements[m.dci]?'RCP · exemple oral':'Fiche officielle · présentation de référence'} ↗</a>
   ${supplements[m.dci]?`<a href="${db}${supplements[m.dci]}/extrait" target="_blank" rel="noopener">RCP · exemple injectable ↗</a>`:''}</div></article>`;
 }
 const list=()=>document.getElementById('txContent');
 function draw(){
  const target=list(),sel=document.getElementById('txFilter'),query=simplify(document.getElementById('txSearch').value);
  if(!target||!sel)return;
  const filter=sel.value,words=query.split(' ');
  const practice=document.querySelector('#vMeds .rxPractice');
  if(practice){
   practice.hidden=false;
   practice.textContent='Psychotropes · Cartes, défis et préparations →';
   practice.href='neurogarde/index.html#topic:psy';
  }
  const matches=records.filter(m=>(!filter||filter===m.family||filter==='urgent'&&m.acute||filter==='psy'&&m.f<5)&&words.every(w=>m.keys.includes(w)));
  const rank=m=>simplify(m.dci)===query?0:m.names.startsWith(query)?1:m.names.includes(query)?2:3;
  if(query)matches.sort((a,b)=>rank(a)-rank(b));
  const cross=cautions.filter(pair=>!filter&&query&&words.every(w=>simplify(pair.join(' ')).includes(w)));
  const match=matches.length===1?matches[0]:matches.find(m=>simplify(m.dci)===query||simplify(m.brand)===query);
  target.innerHTML=`<p class="rxCount" aria-live="polite">${matches.length} fiche${matches.length===1?'':'s'}${failed?' · Complément neurologique indisponible':loaded?'':' · Chargement…'}</p>`+
    (matches.length?'':`<p>Aucun résultat pour cette sélection. <button class="rxClear">Réinitialiser</button></p>`)+
    (cross.length&&!matches.some(m=>m.pairs.some(p=>cross.includes(p)))?`<ul>${cross.map(([a,b,r])=>`<li>${e(a)} + ${e(b)} · ${e(r)}</li>`).join('')}</ul>`:'')+
    matches.map((m,i)=>`<details class="med-card" name="dcis" ${m===match?'open':''}><summary><span>${e(m.dci)}${window.EvcReperes?.medFlag(m.dci)||''}<small>${e(m.brand)}</small></span><i>${e(m.family)}</i></summary><div data-entry="${i}">${m===match?body(m):''}</div></details>`).join('');
  target.querySelectorAll('.med-card').forEach((d,i)=>d.ontoggle=()=>{
   if(!d.open)return;
   const box=d.querySelector('[data-entry]');
   if(!box.firstChild){box.innerHTML=body(matches[i]);if(d.getBoundingClientRect().top<80)d.scrollIntoView({block:'start'})}
  });
  const clear=target.querySelector('.rxClear');
  if(clear)clear.onclick=()=>{sel.value='';document.getElementById('txSearch').value='';draw()};
 }
 function render(name){
   const sel=document.getElementById('txFilter'),search=document.getElementById('txSearch');
   if(!sel||!search)return;
   if(name){search.value=name;sel.value=''}
   const refresh=()=>{
    const old=sel.value;
    const groups=[...new Set(records.map(m=>m.family))].sort((a,b)=>a.localeCompare(b,'fr'));
    sel.innerHTML='<option value="">Toutes les familles</option><option value="urgent">Situations urgentes</option><option value="psy">Psychotropes</option>'+groups.map(f=>`<option>${e(f)}</option>`).join('');
    sel.value=old;draw();
   };
   sel.onchange=draw;search.oninput=draw;refresh();
   if(!loaded&&!failed)ready.then(refresh);
 }
 function open(name){
   sw('meds',{med:name});document.getElementById('txSearch').value=name;document.getElementById('txFilter').value='';draw();
 }
 return {open,render,records,ready};
})();
