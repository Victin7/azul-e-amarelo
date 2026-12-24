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
    h: 'Te conheci num Natal.', p: 'Eu nem imaginava o quanto você ia mudar a minha vida.', contador: true, dica: 'Toque nas fotos' },
  { id: 'construir', fotos: [3, 5, 4], ceu: { hor: -.6, luz: 1 },
    h: 'E a gente foi acontecendo.', p: 'Um dia de cada vez. Quando eu percebi, você já estava em tudo.' },
  { id: 'tempestade', fotos: [10, 9], ceu: { hor: -.6, luz: .12, temp: 1 },
    h: 'Nem todo dia foi fácil.', p: 'A gente passou por muita coisa e foi aprendendo. E eu continuo escolhendo você.' },
  { id: 'preciso', fotos: [8], ceu: { hor: -.6, luz: 1.25 }, grande: true,
    h: 'Eu preciso de você.', p: 'Se este ano me ensinou uma coisa, foi essa. Eu preciso de você mais do que tudo, Sarah.' },
  { id: 'cinema', fotos: [20], rolo: [7, 6, 15, 13, 5, 16, 19], ceu: { hor: -.6, luz: .35 },
    h: 'A gente vive cinema.', p: 'Foram tantos filmes. E o melhor sempre foi ter você na poltrona do lado.' },
  { id: 'simples', fotos: [11, 15, 19], ceu: { hor: -.6, luz: 1.1 },
    h: 'Eu, você e um McDonald’s.', p: 'Não precisa de muito. Com você, o simples já é o melhor do meu dia.', nota: '(Sim, a foto é no Burger King. Ninguém é perfeito.)' },
  { id: 'presenca', anel: [1, 3, 5, 6, 8, 9, 12, 16, 17, 19], ceu: { hor: -.6, luz: .8 },
    h: 'Fica sempre por perto.', p: 'Com você do meu lado, qualquer lugar fica bom.', dica: 'Arraste para o lado para girar' },
  { id: 'arvore', arvore: [2, 4, 6, 8, 9, 14, 16, 17, 18, 20], ceu: { hor: -.6, luz: .3 },
    h: 'Feliz Natal, meu amor.', p: 'Em cada enfeite tem um pedacinho da gente.', estrela: true },
  { id: 'futuro', fotos: [18], ceu: { hor: .43, campo: 1, luz: 1.3 }, trigo: true, grande: true,
    h: 'E em 2027?', p: 'Eu só quero você nele. Se você estiver, já vai ser o melhor ano da minha vida.' },
]
export const CARTA = [
  'Sarah,',
  'Faz um ano que a gente se conheceu, num Natal. E eu ainda fico bobo quando penso em tudo que mudou desde que você chegou.',
  'Eu amei cada cinema, cada McDonald’s, cada dia em que a gente não fez nada demais e mesmo assim foi bom. Acho que é o que eu mais gosto na gente: com você, o simples já basta.',
  'Teve dia difícil também, eu sei. A gente passou por problemas, foi aprendendo e continua aqui.',
  'E no meio disso tudo eu entendi uma coisa: eu preciso de você. Mais do que tudo.',
  'Azul é a minha cor favorita, amarelo é a sua. Separadas já são bonitas. Juntas, viram uma noite estrelada. Pra mim, a gente é isso.',
  'Não sei o que 2027 vai trazer. Só sei que, com você nele, vai ser o melhor ano da minha vida.',
  'Feliz Natal, meu amor.',
]
export const ASSINATURA = 'Victor'
