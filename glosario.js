// Explicaciones generales en lenguaje simple. [qué mide, si está alto, si está bajo]
// Son orientativas: solo el médico puede decir qué significa un valor para esta persona.
const G = {
  // Sangre
  'recuento de eritrocitos': ['Cuenta los glóbulos rojos, las células que llevan oxígeno por el cuerpo.', 'Puede verse con poca hidratación, tabaquismo o altura, entre otras causas.', 'Puede indicar anemia (por falta de hierro, vitaminas u otras causas).'],
  'hematocrito': ['Es el porcentaje de la sangre que ocupan los glóbulos rojos.', 'Suele subir si hay poca hidratación.', 'Suele bajar junto con la hemoglobina cuando hay anemia.'],
  'hemoglobina': ['Es la proteína de los glóbulos rojos que transporta el oxígeno.', 'Puede subir por poca hidratación o por vivir en altura.', 'Es el valor principal para detectar anemia. Puede dar cansancio o palidez.'],
  'vcm': ['Es el tamaño promedio de los glóbulos rojos.', 'Glóbulos más grandes de lo usual: a veces por falta de vitamina B12 o ácido fólico.', 'Glóbulos más pequeños: a veces por falta de hierro.'],
  'hcm': ['Es la cantidad promedio de hemoglobina que tiene cada glóbulo rojo.', 'Suele ir de la mano con el tamaño de los glóbulos rojos.', 'Suele ir de la mano con el tamaño de los glóbulos rojos, por ejemplo en la falta de hierro.'],
  'chcm': ['Es qué tan concentrada está la hemoglobina dentro de los glóbulos rojos.', 'Rara vez tiene importancia por sí solo.', 'Puede bajar cuando falta hierro.'],
  'rdw': ['Mide cuánto varía el tamaño entre los glóbulos rojos.', 'Puede subir cuando faltan hierro o vitaminas, o hay varios cambios a la vez.', 'No suele tener importancia.'],
  'recuento de leucocitos': ['Cuenta los glóbulos blancos, que son las defensas del cuerpo.', 'Suele subir con infecciones, inflamación o estrés.', 'Puede bajar con algunos virus o medicamentos.'],
  'recuento de plaquetas': ['Cuenta las plaquetas, que ayudan a que la sangre coagule.', 'Puede subir con inflamación o falta de hierro.', 'Si bajan mucho, aumenta la tendencia a moretones o sangrado.'],
  'ferritina': ['Indica cuánto hierro tiene guardado el cuerpo.', 'También sube con inflamación, hígado graso u otras causas.', 'Indica pocas reservas de hierro, aunque la hemoglobina todavía esté normal.'],
  // Inflamación
  'vhs': ['Mide qué tan rápido se asientan los glóbulos rojos. Es una señal general de inflamación.', 'Puede subir con inflamación, infecciones o enfermedades reumatológicas. No dice por sí sola cuál.', 'Rara vez tiene importancia.'],
  'proteína c reactiva (pcr)': ['Es una proteína que el hígado produce cuando hay inflamación.', 'Sube con infecciones o inflamación, y puede subir levemente con el sobrepeso.', 'No suele tener importancia.'],
  // Azúcar
  'glucosa': ['Es el azúcar en la sangre, medida en ayunas.', 'Sobre el rango puede indicar que el cuerpo está manejando peor el azúcar. El médico lo mira junto con la hemoglobina glicada.', 'Bajo el rango puede dar mareo o sudor; conviene comentarlo.'],
  'hemoglobina glicada (hba1c)': ['Muestra el promedio del azúcar en la sangre de los últimos 2-3 meses.', 'Sobre el límite normal puede indicar prediabetes o diabetes; solo el médico lo confirma.', 'No suele tener importancia.'],
  'promedio estimado glucosa': ['Es el azúcar promedio de los últimos meses, calculado a partir de la hemoglobina glicada.', 'Sube cuando la hemoglobina glicada sube.', 'No suele tener importancia.'],
  // Riñón
  'creatinina': ['Es un desecho de los músculos que el riñón elimina. Sirve para ver cómo filtra el riñón.', 'Puede indicar que el riñón filtra menos, o poca hidratación.', 'Puede verse con poca masa muscular.'],
  'filtración renal (vfg)': ['Estima cuánta sangre filtran los riñones por minuto.', 'No suele tener importancia.', 'Valores bajos pueden indicar menor función del riñón; el médico lo evalúa en el tiempo.'],
  'ifg mdrd-4': ['Estima cuánta sangre filtran los riñones por minuto (con otra fórmula).', 'No suele tener importancia.', 'Valores bajos pueden indicar menor función del riñón; el médico lo evalúa en el tiempo.'],
  'nitrogeno ureico': ['Es un desecho de las proteínas que elimina el riñón.', 'Puede subir con poca hidratación, mucha proteína en la dieta o menor función renal.', 'Puede bajar con dieta baja en proteínas.'],
  'uremia': ['Es la urea en la sangre, un desecho de las proteínas que elimina el riñón.', 'Puede subir con poca hidratación, mucha proteína en la dieta o menor función renal.', 'Puede bajar con dieta baja en proteínas.'],
  'acido urico': ['Es un desecho que el cuerpo elimina por la orina.', 'Sobre el rango puede causar ataques de gota o piedras en el riñón en algunas personas.', 'Rara vez tiene importancia.'],
  // Vitaminas y minerales
  'calcio': ['Mineral clave para huesos, músculos y nervios.', 'Puede deberse a la paratiroides, vitamina D u otras causas.', 'Puede deberse a falta de vitamina D o de calcio.'],
  'fosforo': ['Mineral que, junto con el calcio, forma los huesos.', 'Puede relacionarse con el riñón o las hormonas de los huesos.', 'Puede verse con mala nutrición o falta de vitamina D.'],
  'magnesio': ['Mineral importante para músculos, nervios y el ritmo del corazón.', 'Rara vez tiene importancia, salvo con problemas renales.', 'Puede dar calambres o cansancio.'],
  'electrolito sodio': ['Sal en la sangre; regula el agua del cuerpo.', 'A menudo por poca hidratación.', 'A veces por exceso de agua o algunos medicamentos.'],
  'electrolito potasio': ['Mineral clave para músculos y el ritmo del corazón.', 'Importa si es muy alto: conviene consultar al médico.', 'Puede dar calambres o debilidad; algunos diuréticos lo bajan.'],
  'electrolito cloro': ['Sal que acompaña al sodio y mantiene el equilibrio del cuerpo.', 'Suele moverse junto con el sodio.', 'Suele moverse junto con el sodio.'],
  'vitamina b12': ['Vitamina necesaria para la sangre y los nervios.', 'Rara vez tiene importancia.', 'Su falta puede dar cansancio, hormigueo o anemia.'],
  'vitamina d': ['Ayuda a absorber calcio y a mantener huesos fuertes.', 'Solo suele ocurrir por exceso de suplementos.', 'Es muy común y se relaciona con la salud de los huesos.'],
  // Hígado
  'got (ast)': ['Es una enzima que se libera cuando el hígado o los músculos se dañan.', 'Puede subir por hígado graso, algunos medicamentos, alcohol o ejercicio intenso reciente.', 'No suele tener importancia.'],
  'gpt (alt)': ['Es una enzima del hígado; sube cuando las células del hígado se irritan.', 'Es frecuente por hígado graso, algunos medicamentos o alcohol.', 'No suele tener importancia.'],
  'ggt': ['Es una enzima del hígado y de las vías biliares, sensible a alcohol, medicamentos y hígado graso.', 'Puede subir por hígado graso, medicamentos o alcohol.', 'No suele tener importancia.'],
  'fosfatasas alcalinas': ['Enzima del hígado, las vías biliares y los huesos.', 'Puede venir del hígado, de las vías biliares o de los huesos.', 'Poco frecuente; el médico lo interpreta con el resto.'],
  'bilirrubina total': ['Es el pigmento que se forma al reciclar los glóbulos rojos; el hígado lo elimina.', 'Puede subir en algunas condiciones del hígado o por una variante benigna frecuente.', 'No suele tener importancia.'],
  'bilirrubina directa': ['Es la bilirrubina que ya pasó por el hígado.', 'Puede relacionarse con la bilis o el hígado.', 'No suele tener importancia.'],
  'bilirrubina indirecta': ['Es la bilirrubina que aún no pasó por el hígado.', 'Puede verse en una variante benigna frecuente o con recambio de glóbulos rojos.', 'No suele tener importancia.'],
  'albumina': ['Es la principal proteína de la sangre; la fabrica el hígado.', 'Suele indicar poca hidratación.', 'Puede reflejar mala nutrición o problemas del hígado o riñón.'],
  'proteinas totales': ['Suma de las proteínas de la sangre.', 'Suele relacionarse con poca hidratación o inflamación.', 'Puede reflejar mala nutrición o problemas del hígado o riñón.'],
  'fib-4': ['Es un puntaje que estima el riesgo de fibrosis (cicatrización) del hígado, usando edad, enzimas y plaquetas.', 'Un puntaje alto indica que conviene que el médico lo evalúe.', 'Un puntaje bajo es tranquilizador.'],
  // Colesterol
  'colesterol total': ['Es la suma de todos los tipos de colesterol en la sangre.', 'Sobre el rango aumenta con los años el riesgo cardiovascular; importa más el LDL.', 'Rara vez tiene importancia.'],
  'colesterol hdl': ['Es el colesterol "bueno": ayuda a retirar el exceso de grasa de las arterias.', 'Más alto es mejor.', 'Si está bajo, protege menos el corazón. El ejercicio ayuda a subirlo.'],
  'colesterol ldl': ['Es el colesterol "malo": puede acumularse en las arterias.', 'Sobre el objetivo que fije el médico aumenta el riesgo cardiovascular. La dieta y el ejercicio ayudan.', 'No suele tener importancia.'],
  'colesterol vldl': ['Es un tipo de colesterol que transporta triglicéridos.', 'Sube junto con los triglicéridos.', 'No suele tener importancia.'],
  'colesterol no hdl': ['Es todo el colesterol "malo" sumado (todo menos el HDL).', 'Sobre el objetivo aumenta el riesgo cardiovascular.', 'No suele tener importancia.'],
  'trigliceridos': ['Son grasas de la sangre que vienen de lo que comes, sobre todo azúcares, harinas y alcohol.', 'Suben con azúcar, alcohol, sobrepeso o poca actividad física.', 'No suele tener importancia.'],
  // Tiroides
  'tsh': ['Es la hormona con que el cerebro le "pide" trabajo a la tiroides.', 'Si está alta, la tiroides puede estar trabajando poco (hipotiroidismo).', 'Si está baja, la tiroides puede estar trabajando de más.'],
  't4 libre': ['Es la hormona principal que produce la tiroides.', 'Puede indicar tiroides muy activa (hipertiroidismo).', 'Puede indicar tiroides poco activa (hipotiroidismo).'],
  // Otros
  'ldh': ['Enzima presente en muchos tejidos; sube con daño de células en músculos, hígado y otros.', 'Es poco específico; el médico lo mira junto con otros exámenes.', 'No suele tener importancia.'],
  'creatinquinasa ck-total': ['Enzima de los músculos. Sube cuando se dañan o se esfuerzan.', 'Puede subir tras ejercicio intenso o con algunos medicamentos.', 'No suele tener importancia.'],
  'creatininuria': ['Es la creatinina medida en la orina.', 'Se usa para corregir otros exámenes de orina.', 'Se usa para corregir otros exámenes de orina.'],
  'factor reumatoideo': ['Es un anticuerpo que se busca en enfermedades reumatológicas, como la artritis reumatoide.', 'Puede aparecer en enfermedades reumatológicas, pero también en personas sanas.', 'No suele tener importancia.'],
  'inr': ['Mide cuánto demora la sangre en coagular.', 'Coagula más lento; es esperable si toma anticoagulantes.', 'No suele tener importancia.'],
  'tiempo de protrombina': ['Mide cuánto demora la sangre en coagular (vía del hígado y las vitaminas).', 'Coagula más lento.', 'No suele tener importancia.'],
  'ttpk': ['Mide cuánto demora la sangre en coagular (otra vía de coagulación).', 'Coagula más lento; el médico busca la causa.', 'No suele tener importancia.'],
  'ttpa-fsl': ['Mide cuánto demora la sangre en coagular (otra vía de coagulación).', 'Coagula más lento; el médico busca la causa.', 'No suele tener importancia.'],
  'ttpa-ratio': ['Compara tu tiempo de coagulación con el de una muestra normal.', 'Coagula más lento; el médico busca la causa.', 'No suele tener importancia.'],
  'complemento c3': ['Es parte del sistema de defensas; se estudia en enfermedades autoinmunes.', 'Puede subir con inflamación.', 'Puede bajar en algunas enfermedades autoinmunes.'],
  'complemento c4': ['Es parte del sistema de defensas; se estudia en enfermedades autoinmunes.', 'Puede subir con inflamación.', 'Puede bajar en algunas enfermedades autoinmunes.'],
  'dsdna': ['Es un anticuerpo que se busca en el lupus y otras enfermedades autoinmunes.', 'Si es positivo, el médico lo evalúa con otros exámenes.', 'Negativo es lo habitual.'],
  'ran': ['Es el número total de glóbulos blancos "neutrófilos", que combaten bacterias.', 'Suele subir con infecciones o inflamación.', 'Si baja mucho, aumenta el riesgo de infecciones.'],
};

const PATRONES = [
  [/^% /, 'Es el porcentaje de este tipo de glóbulo blanco entre todos los glóbulos blancos. Se interpreta junto con el recuento total.'],
  [/totales$/, 'Es el número de este tipo de glóbulo blanco por milímetro cúbico de sangre. Es parte del estudio de las defensas.'],
  [/^ac\.anti cardiolipinas/, 'Son anticuerpos que se buscan en problemas de coagulación y enfermedades autoinmunes. Normalmente deben estar bajos.'],
  [/^igg \d/, 'Es una subclase de inmunoglobulina G, un tipo de anticuerpo de las defensas. Se estudia en enfermedades autoinmunes.'],
  [/^(alfa|beta|gamma)/, 'Es una fracción de las proteínas de la sangre (proteinograma). Se usa para estudiar inflamación y defensas.'],
  [/^(mi-2|tif1|mda5|npx2|sae1|pm-scl|srp)/, 'Es parte de un panel de anticuerpos asociado a enfermedades autoinmunes de los músculos. Negativo es lo esperado.'],
];

const GRUPO = {
  'Sangre': 'Parte del hemograma, el examen que cuenta las células de la sangre.',
  'Hígado': 'Examen que ayuda a ver cómo está funcionando el hígado.',
  'Riñón': 'Examen que ayuda a ver cómo están filtrando los riñones.',
  'Colesterol': 'Parte del perfil lipídico, que mide las grasas de la sangre.',
  'Azúcar': 'Examen relacionado con el manejo del azúcar en el cuerpo.',
  'Tiroides': 'Examen que evalúa cómo funciona la tiroides.',
  'Inflamación': 'Examen que detecta señales generales de inflamación.',
  'Vitaminas y minerales': 'Examen de vitaminas y minerales importantes para el cuerpo.',
};

export function explicar(nombre, grupo, estado) {
  const g = G[nombre.toLowerCase()];
  if (g) return { que: g[0], estado: estado === 'alto' ? g[1] : estado === 'bajo' ? g[2] : null };
  const p = PATRONES.find(([re]) => re.test(nombre.toLowerCase()));
  return { que: p ? p[1] : (GRUPO[grupo] || 'Es parte de los estudios que tu médico pidió. Pregúntale qué busca con este examen.'), estado: null };
}
