import { useState, useEffect } from "react";
import { Wand2, Save, Loader2, Image as ImageIcon } from "lucide-react";
import { translateText } from "../../lib/gemini";
import { useAppContext, GlobalData } from "../../lib/store";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "../../firebase";

export default function GlobalManager() {
  const { globalData, updateGlobal, adminLang } = useAppContext();
  const [data, setData] = useState<GlobalData>(globalData);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  const t = (en: string, tr: string) => adminLang === 'tr' ? tr : en;

  useEffect(() => {
    setData(globalData);
  }, [globalData]);

  const handleTranslate = async () => {
    setIsTranslating(true);
    try {
      const [
        menu1Translations,
        menu2Translations,
        menu3Translations,
        menu4Translations,
        popupLabelFormulationTranslations,
        popupLabelCoreTranslations,
        popupLabelBenefitsTranslations,
        popupLabelDirectionsTranslations,
        popupLabelProtocolTranslations,
        popupLabelGuideTranslations,
        popupLabelBuyTranslations,
        popupLabelRetailerTranslations
      ] = await Promise.all([
        translateText(data.menu1En),
        translateText(data.menu2En),
        translateText(data.menu3En),
        translateText(data.menu4En),
        translateText(data.popupLabelFormulationEn),
        translateText(data.popupLabelCoreEn),
        translateText(data.popupLabelBenefitsEn),
        translateText(data.popupLabelDirectionsEn),
        translateText(data.popupLabelProtocolEn),
        translateText(data.popupLabelGuideEn),
        translateText(data.popupLabelBuyEn),
        translateText(data.popupLabelRetailerEn)
      ]);
      
      setData(prev => ({
        ...prev,
        menu1Es: menu1Translations.es || prev.menu1Es,
        menu1Fr: menu1Translations.fr || prev.menu1Fr,
        menu2Es: menu2Translations.es || prev.menu2Es,
        menu2Fr: menu2Translations.fr || prev.menu2Fr,
        menu3Es: menu3Translations.es || prev.menu3Es,
        menu3Fr: menu3Translations.fr || prev.menu3Fr,
        menu4Es: menu4Translations.es || prev.menu4Es,
        menu4Fr: menu4Translations.fr || prev.menu4Fr,
        popupLabelFormulationEs: popupLabelFormulationTranslations.es || prev.popupLabelFormulationEs,
        popupLabelFormulationFr: popupLabelFormulationTranslations.fr || prev.popupLabelFormulationFr,
        popupLabelCoreEs: popupLabelCoreTranslations.es || prev.popupLabelCoreEs,
        popupLabelCoreFr: popupLabelCoreTranslations.fr || prev.popupLabelCoreFr,
        popupLabelBenefitsEs: popupLabelBenefitsTranslations.es || prev.popupLabelBenefitsEs,
        popupLabelBenefitsFr: popupLabelBenefitsTranslations.fr || prev.popupLabelBenefitsFr,
        popupLabelDirectionsEs: popupLabelDirectionsTranslations.es || prev.popupLabelDirectionsEs,
        popupLabelDirectionsFr: popupLabelDirectionsTranslations.fr || prev.popupLabelDirectionsFr,
        popupLabelProtocolEs: popupLabelProtocolTranslations.es || prev.popupLabelProtocolEs,
        popupLabelProtocolFr: popupLabelProtocolTranslations.fr || prev.popupLabelProtocolFr,
        popupLabelGuideEs: popupLabelGuideTranslations.es || prev.popupLabelGuideEs,
        popupLabelGuideFr: popupLabelGuideTranslations.fr || prev.popupLabelGuideFr,
        popupLabelBuyEs: popupLabelBuyTranslations.es || prev.popupLabelBuyEs,
        popupLabelBuyFr: popupLabelBuyTranslations.fr || prev.popupLabelBuyFr,
        popupLabelRetailerEs: popupLabelRetailerTranslations.es || prev.popupLabelRetailerEs,
        popupLabelRetailerFr: popupLabelRetailerTranslations.fr || prev.popupLabelRetailerFr,
      }));
    } catch (error) {
      console.error(error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateGlobal(data);
    } catch (error: any) {
      alert("Kaydetme başarısız: " + error.message);
    } finally {
      setTimeout(() => setIsSaving(false), 1000);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
        <h2 className="font-semibold text-gray-900">{t("Edit Global Settings", "Genel Ayarları Düzenle")}</h2>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleTranslate}
            disabled={isTranslating}
            className="text-sm font-medium text-primary bg-primary/10 px-4 py-2 rounded-lg hover:bg-primary/20 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <Wand2 size={16} />
            {isTranslating ? t("Translating...", "Çevriliyor...") : t("Auto-Translate", "Otomatik Çevir")}
          </button>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="bg-primary text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50"
          >
            <Save size={16} />
            {isSaving ? t("Saved!", "Kaydedildi!") : t("Save Changes", "Değişiklikleri Kaydet")}
          </button>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Logo Section */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            {t("Logo Settings", "Logo Ayarları")}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Logo Text", "Logo Metni")}</label>
              <input 
                type="text" 
                value={data.logoText}
                onChange={(e) => setData({...data, logoText: e.target.value})}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center justify-between">
                <span>{t("Logo Image URL (Optional)", "Logo Görsel URL (Opsiyonel)")}</span>
                {isUploadingLogo && <Loader2 size={12} className="animate-spin text-primary" />}
                <label className={`cursor-pointer px-2 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded hover:bg-primary/20 transition-colors ${isUploadingLogo ? 'opacity-50 pointer-events-none' : ''}`}>
                  {isUploadingLogo ? t("Uploading...", "Yükleniyor...") : t("Upload PNG", "PNG Yükle")}
                  <input 
                    type="file" 
                    accept="image/png, image/jpeg, image/svg+xml" 
                    className="hidden" 
                    disabled={isUploadingLogo}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if (file.size > 2 * 1024 * 1024) {
                          alert(t("File too large! Maximum size is 2MB.", "Dosya çok büyük! Maksimum boyut 2MB'dır."));
                          return;
                        }
                        
                        setIsUploadingLogo(true);
                        const storageRef = ref(storage, `logos/${Date.now()}_${file.name}`);
                        const uploadTask = uploadBytesResumable(storageRef, file);

                        uploadTask.on('state_changed', 
                          () => {}, 
                          (error) => {
                            console.error("Upload error:", error);
                            alert(t("Upload failed. Please ensure Firebase Storage is enabled.", "Yükleme başarısız oldu. Lütfen Firebase Storage'ın etkin olduğundan emin olun."));
                            setIsUploadingLogo(false);
                          }, 
                          () => {
                            getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
                              setData({...data, logoUrl: downloadURL});
                              setIsUploadingLogo(false);
                            });
                          }
                        );
                      }
                    }}
                  />
                </label>
              </label>
              <input 
                type="text" 
                value={data.logoUrl}
                onChange={(e) => setData({...data, logoUrl: e.target.value})}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                placeholder="https://..."
              />
              {data.logoUrl && (
                <div className="mt-2 h-12 bg-gray-100 border border-gray-200 rounded-lg flex items-center justify-center overflow-hidden">
                  <img src={data.logoUrl} alt="Logo Preview" className="h-full w-auto object-contain p-1" />
                </div>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Logo Link", "Logo Bağlantısı")}</label>
              <input 
                type="text" 
                value={data.logoLink}
                onChange={(e) => setData({...data, logoLink: e.target.value})}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                placeholder="/"
              />
            </div>
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* Discount Code Section */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            {t("Discount Settings", "İndirim Ayarları")}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Discount Code", "İndirim Kodu")}</label>
              <input 
                type="text" 
                value={data.discountCode}
                onChange={(e) => setData({...data, discountCode: e.target.value})}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all font-mono uppercase"
                placeholder="WELCOME20"
              />
              <p className="text-xs text-gray-400">
                {t("This code will be shown to users after they fill out the discount form.", "Bu kod, kullanıcılar indirim formunu doldurduktan sonra gösterilecektir.")}
              </p>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Redirect Link", "Yönlendirme Linki")}</label>
              <input 
                type="text" 
                value={data.discountLink}
                onChange={(e) => setData({...data, discountLink: e.target.value})}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                placeholder="#products"
              />
              <p className="text-xs text-gray-400">
                {t("Where the 'Continue Shopping' button redirects to.", "'Alışverişe Devam Et' butonunun yönlendireceği link.")}
              </p>
            </div>
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* Menu Section */}
        <div className="space-y-4 border-t border-gray-100 pt-8">
          <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            {t("Navigation Menu", "Navigasyon Menüsü")}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* English & Links */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600">EN</span>
                <h3 className="text-sm font-semibold text-gray-900">{t("English (Base) & Links", "İngilizce (Temel) & Bağlantılar")}</h3>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Menu 1", "Menü 1")}</label>
                  <div className="flex gap-2">
                    <input type="text" value={data.menu1En} onChange={(e) => setData({...data, menu1En: e.target.value})} placeholder="Text" className="w-1/2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                    <input type="text" value={data.menu1Link} onChange={(e) => setData({...data, menu1Link: e.target.value})} placeholder="Link (e.g. #home)" className="w-1/2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Menu 2", "Menü 2")}</label>
                  <div className="flex gap-2">
                    <input type="text" value={data.menu2En} onChange={(e) => setData({...data, menu2En: e.target.value})} placeholder="Text" className="w-1/2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                    <input type="text" value={data.menu2Link} onChange={(e) => setData({...data, menu2Link: e.target.value})} placeholder="Link (e.g. #products)" className="w-1/2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Menu 3", "Menü 3")}</label>
                  <div className="flex gap-2">
                    <input type="text" value={data.menu3En} onChange={(e) => setData({...data, menu3En: e.target.value})} placeholder="Text" className="w-1/2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                    <input type="text" value={data.menu3Link} onChange={(e) => setData({...data, menu3Link: e.target.value})} placeholder="Link (e.g. #reviews)" className="w-1/2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Menu 4", "Menü 4")}</label>
                  <div className="flex gap-2">
                    <input type="text" value={data.menu4En} onChange={(e) => setData({...data, menu4En: e.target.value})} placeholder="Text" className="w-1/2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                    <input type="text" value={data.menu4Link} onChange={(e) => setData({...data, menu4Link: e.target.value})} placeholder="Link (e.g. #about)" className="w-1/2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                  </div>
                </div>
              </div>
            </div>

            {/* Spanish */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                <span className="w-6 h-6 rounded-full bg-blue-50 flex items-center justify-center text-xs font-bold text-blue-600">ES</span>
                <h3 className="text-sm font-semibold text-gray-900">{t("Spanish", "İspanyolca")}</h3>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Menu 1", "Menü 1")}</label>
                  <input type="text" value={data.menu1Es} onChange={(e) => setData({...data, menu1Es: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Menu 2", "Menü 2")}</label>
                  <input type="text" value={data.menu2Es} onChange={(e) => setData({...data, menu2Es: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Menu 3", "Menü 3")}</label>
                  <input type="text" value={data.menu3Es} onChange={(e) => setData({...data, menu3Es: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Menu 4", "Menü 4")}</label>
                  <input type="text" value={data.menu4Es} onChange={(e) => setData({...data, menu4Es: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
              </div>
            </div>

            {/* French */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                <span className="w-6 h-6 rounded-full bg-purple-50 flex items-center justify-center text-xs font-bold text-purple-600">FR</span>
                <h3 className="text-sm font-semibold text-gray-900">{t("French", "Fransızca")}</h3>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Menu 1", "Menü 1")}</label>
                  <input type="text" value={data.menu1Fr} onChange={(e) => setData({...data, menu1Fr: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Menu 2", "Menü 2")}</label>
                  <input type="text" value={data.menu2Fr} onChange={(e) => setData({...data, menu2Fr: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Menu 3", "Menü 3")}</label>
                  <input type="text" value={data.menu3Fr} onChange={(e) => setData({...data, menu3Fr: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Menu 4", "Menü 4")}</label>
                  <input type="text" value={data.menu4Fr} onChange={(e) => setData({...data, menu4Fr: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* Product Modal Labels Section */}
        <div className="space-y-4 border-t border-gray-100 pt-8">
          <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            {t("Product Modal Labels", "Ürün Kartı Etiketleri")}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* English */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600">EN</span>
                <h3 className="text-sm font-semibold text-gray-900">{t("English", "İngilizce")}</h3>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Clinical Formulation", "Klinik Formülasyon")}</label>
                  <input type="text" value={data.popupLabelFormulationEn} onChange={(e) => setData({...data, popupLabelFormulationEn: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Core Formulation", "Temel Formülasyon")}</label>
                  <input type="text" value={data.popupLabelCoreEn} onChange={(e) => setData({...data, popupLabelCoreEn: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Clinical Benefits", "Klinik Faydalar")}</label>
                  <input type="text" value={data.popupLabelBenefitsEn} onChange={(e) => setData({...data, popupLabelBenefitsEn: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Directions for Use", "Kullanım Talimatları")}</label>
                  <input type="text" value={data.popupLabelDirectionsEn} onChange={(e) => setData({...data, popupLabelDirectionsEn: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Clinical Protocol", "Klinik Protokol")}</label>
                  <input type="text" value={data.popupLabelProtocolEn} onChange={(e) => setData({...data, popupLabelProtocolEn: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Application Guide", "Uygulama Rehberi")}</label>
                  <input type="text" value={data.popupLabelGuideEn} onChange={(e) => setData({...data, popupLabelGuideEn: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Buy Button", "Satın Al Butonu")}</label>
                  <input type="text" value={data.popupLabelBuyEn} onChange={(e) => setData({...data, popupLabelBuyEn: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Retailer Text", "Satıcı Metni")}</label>
                  <input type="text" value={data.popupLabelRetailerEn} onChange={(e) => setData({...data, popupLabelRetailerEn: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
              </div>
            </div>

            {/* Spanish */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                <span className="w-6 h-6 rounded-full bg-blue-50 flex items-center justify-center text-xs font-bold text-blue-600">ES</span>
                <h3 className="text-sm font-semibold text-gray-900">{t("Spanish", "İspanyolca")}</h3>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Clinical Formulation", "Klinik Formülasyon")}</label>
                  <input type="text" value={data.popupLabelFormulationEs} onChange={(e) => setData({...data, popupLabelFormulationEs: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Core Formulation", "Temel Formülasyon")}</label>
                  <input type="text" value={data.popupLabelCoreEs} onChange={(e) => setData({...data, popupLabelCoreEs: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Clinical Benefits", "Klinik Faydalar")}</label>
                  <input type="text" value={data.popupLabelBenefitsEs} onChange={(e) => setData({...data, popupLabelBenefitsEs: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Directions for Use", "Kullanım Talimatları")}</label>
                  <input type="text" value={data.popupLabelDirectionsEs} onChange={(e) => setData({...data, popupLabelDirectionsEs: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Clinical Protocol", "Klinik Protokol")}</label>
                  <input type="text" value={data.popupLabelProtocolEs} onChange={(e) => setData({...data, popupLabelProtocolEs: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Application Guide", "Uygulama Rehberi")}</label>
                  <input type="text" value={data.popupLabelGuideEs} onChange={(e) => setData({...data, popupLabelGuideEs: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Buy Button", "Satın Al Butonu")}</label>
                  <input type="text" value={data.popupLabelBuyEs} onChange={(e) => setData({...data, popupLabelBuyEs: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Retailer Text", "Satıcı Metni")}</label>
                  <input type="text" value={data.popupLabelRetailerEs} onChange={(e) => setData({...data, popupLabelRetailerEs: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
              </div>
            </div>

            {/* French */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                <span className="w-6 h-6 rounded-full bg-purple-50 flex items-center justify-center text-xs font-bold text-purple-600">FR</span>
                <h3 className="text-sm font-semibold text-gray-900">{t("French", "Fransızca")}</h3>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Clinical Formulation", "Klinik Formülasyon")}</label>
                  <input type="text" value={data.popupLabelFormulationFr} onChange={(e) => setData({...data, popupLabelFormulationFr: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Core Formulation", "Temel Formülasyon")}</label>
                  <input type="text" value={data.popupLabelCoreFr} onChange={(e) => setData({...data, popupLabelCoreFr: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Clinical Benefits", "Klinik Faydalar")}</label>
                  <input type="text" value={data.popupLabelBenefitsFr} onChange={(e) => setData({...data, popupLabelBenefitsFr: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Directions for Use", "Kullanım Talimatları")}</label>
                  <input type="text" value={data.popupLabelDirectionsFr} onChange={(e) => setData({...data, popupLabelDirectionsFr: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Clinical Protocol", "Klinik Protokol")}</label>
                  <input type="text" value={data.popupLabelProtocolFr} onChange={(e) => setData({...data, popupLabelProtocolFr: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Application Guide", "Uygulama Rehberi")}</label>
                  <input type="text" value={data.popupLabelGuideFr} onChange={(e) => setData({...data, popupLabelGuideFr: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Buy Button", "Satın Al Butonu")}</label>
                  <input type="text" value={data.popupLabelBuyFr} onChange={(e) => setData({...data, popupLabelBuyFr: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t("Retailer Text", "Satıcı Metni")}</label>
                  <input type="text" value={data.popupLabelRetailerFr} onChange={(e) => setData({...data, popupLabelRetailerFr: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
