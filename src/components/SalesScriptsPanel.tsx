import { useState } from 'react';
import { Check, ChevronDown, Copy, MessageSquareText } from 'lucide-react';

interface SalesScriptItem {
  id: string;
  question: string;
  tag: string;
  reply: string;
}

const CLOSING_SCRIPTS: SalesScriptItem[] = [
  {
    id: 'price',
    question: '“¿Cuánto cuesta?”',
    tag: 'Precio claro sin rodeos',
    reply:
      'Tenemos un *precio único de $150 USD (pago único, sin mensualidades)* para tu landing page sencilla completa. Incluye:\n\n' +
      '✅ Diseño 100% personalizado con tu logo y fotos reales\n' +
      '✅ Adaptada a celulares e instalable como App (PWA)\n' +
      '✅ Botones directos a WhatsApp + formulario de citas/pedidos\n' +
      '✅ Catálogo con precios en $ USD y Bs (tasa BCV automática)\n' +
      '✅ Mapa Google Maps, reseñas y conexión con tu dominio si lo tienes\n\n' +
      '*(Nota: si necesitas base de datos, login de usuarios, panel administrativo o funciones avanzadas a medida, el precio cambia y se cotiza aparte).* \n\n' +
      'Para arrancar hoy solo abonas el *50% ($75)* y el otro *50% ($75)* al entregártela lista en 24-48 horas.',
  },
  {
    id: 'expensive',
    question: '“Está caro / Ahorita no puedo”',
    tag: 'Bajar barrera con 50%/50%',
    reply:
      'Entiendo totalmente 🙌 Por eso te dejo arrancar solo con *$75 USD* (Pago Móvil BCV, Binance o Zelle) y pagas los otros *$75 USD* cuando ya tengas tu landing page lista en tus manos funcionando.\n\n' +
      'Con un par de clientes nuevos que te escriban desde Google ya recuperas la inversión. ¿Te gustaría apartar el cupo para entregarla esta semana?',
  },
  {
    id: 'think',
    question: '“Déjame pensarlo / consultarlo”',
    tag: 'Cero presión + escasez suave',
    reply:
      '¡Claro que sí, sin ningún compromiso! 👍 Te dejo guardado tu demo activo por *48 horas* para que lo revises con calma con tus socios o equipo.\n\n' +
      'Si quieres que le cambie algún color, texto o número antes de decidir, me avisas por aquí y lo ajusto en minutos.',
  },
  {
    id: 'pay',
    question: '“Sí, quiero activarla, ¿cómo pago?”',
    tag: 'Cierre y cobro inmediato',
    reply:
      '¡Buenísimo! Para dejar tu landing page 100% online en 24-48 horas ($150 pago único), puedes hacer el *50% de inicial ($75 USD)* por:\n' +
      '• Pago Móvil / Transferencia (tasa BCV)\n' +
      '• Binance USDT\n' +
      '• Zelle\n\n' +
      'Apenas hagas el envío, mándame por aquí el capture y estos 3 datos:\n' +
      '1️⃣ Tu logo (o nombre exacto)\n' +
      '2️⃣ 3 a 5 fotos reales de tu negocio\n' +
      '3️⃣ Lista corta de tus servicios principales y horarios 🚀',
  },
  {
    id: 'instagram',
    question: '“Ya tengo Instagram, ¿para qué web?”',
    tag: 'Diferencia Google vs Redes',
    reply:
      '¡Instagram es buenísimo para mostrar tu trabajo! Pero cuando alguien tiene una urgencia o busca comprar *hoy* en tu zona, busca en *Google* y *Google Maps*, no en Reels.\n\n' +
      'Una web conecta tu ficha de Google Maps con tu Instagram y tu WhatsApp en un solo lugar serio, para que no se te escape quien busca directo en Google.',
  },
  {
    id: 'changes',
    question: '“Quiero cambiar fotos o colores primero”',
    tag: 'Personalización rápida',
    reply:
      '¡Con gusto! Pásame por aquí 2 o 3 fotos reales de tu negocio y dime qué color o detalle quieres cambiar. Te monto una actualización rápida de tu muestra hoy mismo para que veas exactamente cómo quedaría antes de pagar 👍',
  },
];

export function SalesScriptsPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#141820] dark:shadow-none">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
            <MessageSquareText className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-black text-slate-900 dark:text-white">
              💬 ¿Qué responder si un cliente te escribe?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Respuestas probadas para cerrar en $150 pago único en 1 clic (copia y pega en WhatsApp)
            </p>
          </div>
        </div>

        <ChevronDown
          className={`h-5 w-5 shrink-0 text-slate-500 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {CLOSING_SCRIPTS.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#0E1219]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-black text-slate-900 dark:text-white">
                      {item.question}
                    </span>
                    <span className="shrink-0 rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-extrabold text-sky-800 dark:bg-sky-500/15 dark:text-sky-300">
                      {item.tag}
                    </span>
                  </div>
                  <p className="mt-2.5 whitespace-pre-line text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.reply}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleCopy(item.id, item.reply)}
                  className="mt-3 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold text-slate-800 transition-colors hover:border-emerald-400 hover:bg-emerald-50 dark:border-white/15 dark:bg-[#141820] dark:text-white dark:hover:border-emerald-400"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-emerald-700 dark:text-emerald-300">
                        ¡Respuesta copiada! Pégalo en WhatsApp
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copiar respuesta</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
