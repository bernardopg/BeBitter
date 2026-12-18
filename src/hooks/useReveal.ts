import { useInView } from "react-intersection-observer";

/**
 * useInView para animações de entrada que nunca deixam conteúdo escondido.
 *
 * O IntersectionObserver só avisa quando o elemento cruza a área visível. Se a
 * rolagem pula a seção inteira (link de âncora, tecla End, barra de rolagem,
 * restauração de posição), ela nunca cruza, o aviso não vem e a seção fica com
 * opacity 0 para sempre. Estendendo a raiz para cima, tudo que já ficou acima
 * da tela também conta como visto.
 */
export const useReveal = () =>
  useInView({ triggerOnce: true, threshold: 0, rootMargin: "100000px 0px 0px 0px" });
