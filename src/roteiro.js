// Todo o texto e a ordem das fotos ficam aqui. Mude à vontade.
// fotos: números dos arquivos em public/fotos
// ceu: hor = altura do horizonte, campo = trigo amarelo, luz = quanto amarelo há no céu, temp = tempestade
// Vídeo oficial da música no YouTube (Vejo Enfim a Luz Brilhar, canal DisneyMusicBRVEVO)
export const MUSICA = 'sRITrFmTT3s'
export const NATAL_1 = new Date(2025, 11, 25)
export const ALT = {
  1: 'Nós dois sorrindo sob um céu azul', 2: 'Passeio entre as árvores', 3: 'Deitados na grama do parque',
  4: 'Nós dois encostados na palmeira, em preto e branco', 5: 'Rosto com rosto debaixo da palmeira',
  7: 'Nós dois com a camisa do Brasil', 8: 'Beijo no rosto em frente ao espelho', 9: 'Rostos colados, abraçados',
  10: 'Nós dois na academia', 11: 'Foto no espelho, em frente ao Burger King', 15: 'Foto no espelho da loja',
  17: 'Beijo em frente às palmeiras', 18: 'Beijo no rosto, roupa de festa, luzes ao fundo', 20: 'Nós dois no cinema',
}
export const CENAS = [
  { id: 'natal', fotos: [1, 2], ceu: { hor: -.6, luz: .8 },
    h: 'Tudo começou num Natal.', p: 'Natal de 2025. Foi quando a gente se conheceu.', contador: true, dica: 'Toque nas fotos' },
  { id: 'construir', fotos: [3, 5, 4], ceu: { hor: -.6, luz: 1 },
    h: 'Pincelada por pincelada.', p: 'Ninguém pinta uma noite estrelada de uma vez. A gente foi se construindo com o tempo.' },
  { id: 'tempestade', fotos: [10, 9], ceu: { hor: -.6, luz: .12, temp: 1 },
    h: 'Teve tempestade também.', p: 'A gente passou por vários problemas. E com cada um deles, foi aprendendo.' },
  { id: 'preciso', fotos: [8], ceu: { hor: -.6, luz: 1.25 }, grande: true,
    h: 'Eu preciso de você.', p: 'De tudo que este ano me ensinou, foi isso que eu mais aprendi. Mais do que tudo, Sarah.' },
  { id: 'cinema', fotos: [20], rolo: [7, 6, 15, 13, 5, 16, 19], ceu: { hor: -.6, luz: .35 },
    h: 'A gente vive cinema.', p: 'Foram várias sessões em 2026. Mas o filme que eu mais gosto é o nosso.' },
  { id: 'simples', fotos: [11, 15, 19], ceu: { hor: -.6, luz: 1.1 },
    h: 'A gente ama o McDonald’s.', p: 'E ama o que é simples, desde que seja junto.', nota: '(Sim, a foto é no Burger King. Ninguém é perfeito.)' },
  { id: 'presenca', anel: [1, 3, 5, 6, 8, 9, 12, 16, 17, 19], ceu: { hor: -.6, luz: .8 },
    h: 'Sua presença muda a cor de tudo.', p: 'Estar perto um do outro é o que importa pra gente.', dica: 'Arraste para o lado para girar' },
  { id: 'arvore', arvore: [2, 4, 6, 8, 9, 14, 16, 17, 18, 20], ceu: { hor: -.6, luz: .3 },
    h: 'Feliz Natal, Sarah.', p: 'Cada enfeite é um pedaço do nosso ano.', estrela: true },
  { id: 'futuro', fotos: [18], ceu: { hor: .43, campo: 1, luz: 1.3 }, trigo: true, grande: true,
    h: 'E 2027?', p: 'Se você estiver nele, vai ser o melhor ano. E vai ser importante demais pra mim.' },
]
export const CARTA = [
  'Sarah,',
  'A gente se conheceu num Natal. Um ano depois, é nele que eu quero te dizer isto.',
  'Este ano teve cinema, teve McDonald’s, teve um monte de momento simples que só foi especial porque era com você. Teve problema também, e a gente foi aprendendo com tudo.',
  'O que eu mais aprendi foi que eu preciso de você. Mais do que tudo.',
  'Azul é a minha cor favorita. Amarelo é a sua. Van Gogh juntou as duas e fez uma noite inteira brilhar. É assim que eu vejo a gente.',
  'Se você estiver no meu 2027, ele já vai ser o melhor ano.',
  'Feliz Natal.',
]
export const ASSINATURA = 'Victor'
