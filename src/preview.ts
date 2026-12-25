export type ExaniArea =
  | 'Comprensión Lectora'
  | 'Pensamiento Matemático'
  | 'Pensamiento Analítico'
  | 'Estructura de la Lengua';

export const reading = [
  'Lucía y Joel tenían una hora para preparar el examen. Joel dividió los sesenta minutos entre los tres temas del temario. Lucía, en cambio, cerró el cuaderno y trató de explicar cada tema sin mirar sus apuntes.',
  'Pudo reconstruir dos explicaciones, pero en la tercera confundió un ejemplo con la regla que pretendía ilustrar. Dedicó a esa dificultad la mayor parte de la hora. Antes de terminar, volvió a explicar los tres temas con ejemplos nuevos.',
  'Al salir, Joel le preguntó si convenía estudiar siempre el último tema durante más tiempo. «No fue por ser el último», respondió Lucía. «Mañana podría necesitar más tiempo para el primero».'
];

export interface ExaniQuestion {
  passage?: string[];
  feedback?: string[];
  id: string;
  number: number;
  area: ExaniArea;
  difficulty: 'Básico' | 'Intermedio' | 'Avanzado';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const examples:ExaniQuestion[] = [
  {
    id: 'cl-01', passage: reading,
    feedback: ['No se midió la velocidad. Observa qué decidió después de explicar los temas.', 'Exacto: encontró una dificultad y cambió el reparto de su hora.', 'Usar ejemplos nuevos requiere algo distinto de repetir definiciones.', 'Lucía se prepara para el examen; no propone eliminarlo.'],
    number: 1,
    area: 'Comprensión Lectora',
    difficulty: 'Intermedio',
    question:
      '¿Qué favorece la estrategia de Lucía al comprobar primero qué puede explicar?',
    options: [
      'La velocidad de lectura mecánica.',
      'La asignación eficiente del tiempo de estudio.',
      'La memorización literal de definiciones.',
      'La eliminación total de los exámenes.',
    ],
    correctIndex: 1,
    explanation:
      'Al distinguir lo dominado de lo pendiente, el estudiante distribuye su esfuerzo de forma más eficiente.',
  },
  {
    id: 'pm-01',
    number: 14,
    area: 'Pensamiento Matemático',
    difficulty: 'Intermedio',
    question:
      'Un tanque de agua tiene una capacidad de 1,200 litros. Si actualmente contiene 3/5 de su capacidad y se consumen 180 litros, ¿qué porcentaje de la capacidad total queda disponible en el tanque?',
    options: ['40%', '45%', '50%', '55%'],
    correctIndex: 1,
    explanation:
      '3/5 de 1,200 = 720 litros. Al restar 180 litros quedan 540 litros. 540 / 1,200 = 0.45 = 45%.',
  },
  {
    id: 'pa-01',
    number: 27,
    area: 'Pensamiento Analítico',
    difficulty: 'Intermedio',
    question:
      'Identifica el siguiente término en la sucesión: 4, 9, 19, 39, 79, ...',
    options: ['119', '139', '159', '169'],
    correctIndex: 2,
    explanation:
      'Cada término se obtiene multiplicando el anterior por 2 y sumando 1: (79 × 2) + 1 = 159.',
  },
  {
    id: 'el-01',
    number: 39,
    area: 'Estructura de la Lengua',
    difficulty: 'Básico',
    question: 'Elige la opción que presenta concordancia gramatical correcta:',
    options: [
      'Hubieron muchos aspirantes en la convocatoria de este año.',
      'Habían varias guías disponibles en la biblioteca digital.',
      'Hubo muchos aspirantes en la convocatoria de este año.',
      'Hacen varios meses que inició el curso propedéutico.',
    ],
    correctIndex: 2,
    explanation:
      'El verbo "haber" con sentido existencial es impersonal y se conjuga siempre en tercera persona del singular ("Hubo").',
  },
];
export const readingSet: ExaniQuestion[] = [
  examples[0],
  {id:'lectura-b',number:2,area:'Comprensión Lectora',difficulty:'Básico',passage:reading,
   question:'¿Qué hizo Lucía justo antes de terminar la sesión?',
   options:['Dividió la hora en tres partes.','Consultó a Joel.','Explicó los temas con ejemplos nuevos.'],correctIndex:2,
   feedback:['Esa fue la decisión de Joel.','La conversación ocurrió al salir.','La pista temporal es «Antes de terminar».'],
   explanation:'Busca el marcador de tiempo en el segundo párrafo y verifica quién realiza la acción.'},
  {id:'lectura-c',number:3,area:'Comprensión Lectora',difficulty:'Intermedio',passage:reading,
   question:'¿Qué idea de Joel cuestiona la última respuesta de Lucía?',
   options:['Que el orden de los temas determina cuánto tiempo necesitan.','Que el examen incluye tres temas.','Que es posible estudiar en una hora.'],correctIndex:0,
   feedback:['El primer tema podría ser mañana el más difícil.','Lucía no discute cuántos temas hay.','Ambos dedicaron una hora a estudiar.'],
   explanation:'Contrasta «último» con «primero»: el criterio es la dificultad encontrada, no la posición.'}
];

export const FREE_PREVIEW_QUESTIONS: ExaniQuestion[] = [
  ...readingSet,
  examples[1], // Pensamiento Matemático
  examples[2], // Pensamiento Analítico
  examples[3], // Estructura de la Lengua
];
