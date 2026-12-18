import { useAnalytics } from "@/components/Analytics";
import ContactForm from "@/components/ContactForm";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CONFIG } from "@/constants/config";
import { useLanguage } from "@/hooks/useLanguage";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { showSuccess } from "@/utils/toast";
import { m as motion } from "framer-motion";
import {
  Calendar,
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

const CONTACT_EMAIL = CONFIG.EMAIL;

export const ContactSection = () => {
  const { t } = useLanguage();
  const { trackButtonClick, trackContactAttempt } = useAnalytics();
  const { registerElement, isVisible, getAnimationProps } = useScrollAnimation();

  const contactRef = useRef<HTMLElement>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const contactInView = isVisible('contact');

  useEffect(() => {
    if (contactRef.current) {
      registerElement(contactRef.current, 'contact');
    }
  }, [registerElement]);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(CONTACT_EMAIL).then(() => {
      setCopiedEmail(true);
      showSuccess(t("contact.emailCopied"));
      trackButtonClick("copy_email", "contact");
      setTimeout(() => setCopiedEmail(false), 2000);
    });
  };

  const handleContactMethod = (method: string, url: string) => {
    trackContactAttempt(method);
    window.open(url, "_blank");
  };

  return (
    <section ref={contactRef} className="py-12 md:py-20 overflow-x-hidden" id="contact">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <motion.div
            className="text-center space-y-3 mb-8 md:mb-16"
            {...getAnimationProps}
            animate={contactInView ? getAnimationProps.animate : getAnimationProps.initial}
          >
            <div className="flex items-center justify-center gap-2 mb-4">
              <MessageCircle className="h-6 w-6 text-primary" />
              <span className="text-sm font-semibold text-primary uppercase tracking-wider">
                {t("contact.subtitle")}
              </span>
            </div>

            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold">
              {t("contact.title")}
            </h2>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              {t("contact.description")}
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
            {/* Contact Methods */}
            <motion.div
              className="space-y-6 min-w-0"
              initial={{ opacity: 0, y: 20 }}
              animate={
                contactInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
              }
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Send className="h-5 w-5" />
                    {t("contact.methods.title")}
                  </CardTitle>
                  <CardDescription>
                    {t("contact.methods.description")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Email */}
                  <motion.button
                    onClick={handleCopyEmail}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors duration-200 group w-full text-left"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors duration-200">
                      <Mail className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium">
                        {copiedEmail ? t("contact.emailCopied") : t("contact.email")}
                      </div>
                      <div className="text-sm text-muted-foreground group-hover:text-primary transition-colors duration-200 break-all">
                        {CONFIG.EMAIL}
                      </div>
                    </div>
                    <div className="hidden md:block text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                      {t("contact.clickToCopy")}
                    </div>
                  </motion.button>

                  {/* WhatsApp */}
                  <motion.button
                    onClick={() => handleContactMethod("whatsapp", CONFIG.WHATSAPP_URL)}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors duration-200 group w-full text-left"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors duration-200">
                      <Phone className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium">
                        {t("contact.whatsapp")}
                      </div>
                      <div className="text-sm text-muted-foreground group-hover:text-primary transition-colors duration-200 truncate">
                        +55 (31) 98491-6431
                      </div>
                    </div>
                    <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors duration-200" />
                  </motion.button>

                  {/* Cal.com (open-source) */}
                  <motion.button
                    onClick={() => handleContactMethod("cal", CONFIG.CAL_URL)}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors duration-200 group w-full text-left"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors duration-200">
                      <Calendar className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium">Cal.com</div>
                      <div className="text-sm text-muted-foreground group-hover:text-primary transition-colors duration-200 truncate">
                        {t("contact.scheduleCall")}
                      </div>
                    </div>
                    <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors duration-200" />
                  </motion.button>
                </CardContent>
              </Card>

              {/* Trust panel */}
              <motion.div
                className="grid grid-cols-3 gap-3"
                initial={{ opacity: 0, y: 20 }}
                animate={
                  contactInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
                }
                transition={{ duration: 0.6, delay: 0.5 }}
              >
                <div className="text-center px-2 py-4 sm:p-4 rounded-xl border bg-primary/5">
                  <div className="text-2xl font-bold gradient-text">24h</div>
                  <div className="mt-1 text-xs text-muted-foreground leading-tight">
                    {t("contact.responseTime")}
                  </div>
                </div>
                <div className="text-center px-2 py-4 sm:p-4 rounded-xl border bg-primary/5">
                  <div className="text-2xl font-bold gradient-text">PT/EN</div>
                  <div className="mt-1 text-xs text-muted-foreground leading-tight">
                    {t("contact.languages")}
                  </div>
                </div>
                <div className="text-center px-2 py-4 sm:p-4 rounded-xl border bg-primary/5">
                  <div className="flex items-center justify-center gap-1.5 text-2xl font-bold text-emerald-500">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground leading-tight">
                    {t("hero.availability")}
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Contact Form */}
            <motion.div
              className="min-w-0"
              initial={{ opacity: 0, y: 20 }}
              animate={
                contactInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
              }
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <ContactForm />
            </motion.div>
          </div>

          {/* CTA Section */}
          <motion.div
            className="text-center mt-8 md:mt-16 p-6 md:p-8 bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 rounded-2xl"
            initial={{ opacity: 0, y: 30 }}
            animate={
              contactInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }
            }
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <h3 className="text-xl md:text-2xl font-bold mb-3 md:mb-4">
              {t("contact.cta.title")}
            </h3>
            <p className="text-muted-foreground mb-5 md:mb-6 max-w-2xl mx-auto">
              {t("contact.cta.description")}
            </p>
            <Button
              size="lg"
              onClick={() => {
                trackButtonClick("cta_whatsapp", "contact");
                handleContactMethod("whatsapp", CONFIG.WHATSAPP_URL);
              }}
              className="group"
            >
              <MessageCircle className="mr-2 h-4 w-4" />
              {t("contact.cta.button")}
              <ExternalLink className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
