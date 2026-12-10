"use client";

import { useState, useRef } from "react";

type Exercicio = {
  id: number;
  nome: string;
  grupoMuscular: string;
  categoria: string;
  imagem: string | null;
  youtube: string;
  video?: string | null;
  favorito: boolean;
  tipo: "app" | "meu";
};

const exerciciosIniciais: Exercicio[] = [
  // Posterior de coxa
  { id: 1,  nome: "Mesa flexora",                    grupoMuscular: "Posterior de coxa",  categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 2,  nome: "Cadeira flexora",                 grupoMuscular: "Posterior de coxa",  categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 3,  nome: "Flexor sentado",                  grupoMuscular: "Posterior de coxa",  categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 4,  nome: "Stiff com barra",                 grupoMuscular: "Posterior de coxa",  categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 5,  nome: "Stiff com halter",                grupoMuscular: "Posterior de coxa",  categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 6,  nome: "Deadlift romeno",                 grupoMuscular: "Posterior de coxa",  categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 7,  nome: "Leg curl deitado",                grupoMuscular: "Posterior de coxa",  categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Quadríceps
  { id: 10, nome: "Agachamento livre",               grupoMuscular: "Quadríceps",         categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 11, nome: "Agachamento no smith",            grupoMuscular: "Quadríceps",         categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 12, nome: "Leg press 45°",                   grupoMuscular: "Quadríceps",         categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 13, nome: "Cadeira extensora",               grupoMuscular: "Quadríceps",         categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 14, nome: "Hack squat",                      grupoMuscular: "Quadríceps",         categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 15, nome: "Agachamento búlgaro",             grupoMuscular: "Quadríceps",         categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 16, nome: "Avanço com halter",               grupoMuscular: "Quadríceps",         categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 17, nome: "Agachamento sumô",                grupoMuscular: "Quadríceps",         categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Glúteo máximo
  { id: 20, nome: "Elevação pélvica (Hip Thrust)",   grupoMuscular: "Glúteo máximo",      categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 21, nome: "Elevação pélvica na máquina",     grupoMuscular: "Glúteo máximo",      categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 22, nome: "Glúteo no cross (coice)",         grupoMuscular: "Glúteo máximo",      categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 23, nome: "Leg press pés altos",             grupoMuscular: "Glúteo máximo",      categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 24, nome: "Agachamento profundo",            grupoMuscular: "Glúteo máximo",      categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 25, nome: "Glúteo 4 apoios na máquina",      grupoMuscular: "Glúteo máximo",      categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Glúteo médio
  { id: 30, nome: "Cadeira abdutora",                grupoMuscular: "Glúteo médio",       categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 31, nome: "Cadeira abdutora 90°",            grupoMuscular: "Glúteo médio",       categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 32, nome: "Abdução no cross em pé",          grupoMuscular: "Glúteo médio",       categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 33, nome: "Abdução deitada com elástico",    grupoMuscular: "Glúteo médio",       categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 34, nome: "Agachamento lateral",             grupoMuscular: "Glúteo médio",       categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Panturrilha
  { id: 40, nome: "Panturrilha em pé",               grupoMuscular: "Panturrilha",        categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 41, nome: "Panturrilha sentado",             grupoMuscular: "Panturrilha",        categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 42, nome: "Panturrilha no leg press",        grupoMuscular: "Panturrilha",        categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 43, nome: "Panturrilha unilateral",          grupoMuscular: "Panturrilha",        categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Latíssimo (costas)
  { id: 50, nome: "Pulldown na polia (barra larga)", grupoMuscular: "Latíssimo",          categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 51, nome: "Pulldown triângulo",              grupoMuscular: "Latíssimo",          categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 52, nome: "Pulldown pronado estreito",       grupoMuscular: "Latíssimo",          categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 53, nome: "Remada baixa na polia",           grupoMuscular: "Latíssimo",          categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 54, nome: "Remada unilateral com halter",    grupoMuscular: "Latíssimo",          categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 55, nome: "Barra fixa",                      grupoMuscular: "Latíssimo",          categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 56, nome: "Pullover na polia",               grupoMuscular: "Latíssimo",          categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 57, nome: "Remada curvada com barra",        grupoMuscular: "Latíssimo",          categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Upper back
  { id: 60, nome: "Remada na máquina",               grupoMuscular: "Upper back",         categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 61, nome: "Face pull na polia",              grupoMuscular: "Upper back",         categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 62, nome: "Crucifixo invertido",             grupoMuscular: "Upper back",         categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 63, nome: "Voador invertido",                grupoMuscular: "Upper back",         categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 64, nome: "Encolhimento de ombros",          grupoMuscular: "Upper back",         categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Deltóide (ombros)
  { id: 70, nome: "Desenvolvimento com halter",      grupoMuscular: "Deltóide",           categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 71, nome: "Desenvolvimento com barra",       grupoMuscular: "Deltóide",           categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 72, nome: "Desenvolvimento Arnold",          grupoMuscular: "Deltóide",           categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 73, nome: "Desenvolvimento na máquina",      grupoMuscular: "Deltóide",           categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 74, nome: "Elevação lateral com halter",     grupoMuscular: "Deltóide lateral",   categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 75, nome: "Elevação lateral na polia",       grupoMuscular: "Deltóide lateral",   categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 76, nome: "Elevação lateral na máquina",     grupoMuscular: "Deltóide lateral",   categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 77, nome: "Elevação frontal com halter",     grupoMuscular: "Deltóide anterior",  categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 78, nome: "Elevação frontal com barra",      grupoMuscular: "Deltóide anterior",  categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Peito
  { id: 80, nome: "Supino reto com barra",           grupoMuscular: "Peito",              categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 81, nome: "Supino reto com halter",          grupoMuscular: "Peito",              categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 82, nome: "Supino inclinado com barra",      grupoMuscular: "Peito",              categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 83, nome: "Supino inclinado com halter",     grupoMuscular: "Peito",              categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 84, nome: "Supino declinado com halter",     grupoMuscular: "Peito",              categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 85, nome: "Crucifixo com halter",            grupoMuscular: "Peito",              categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 86, nome: "Crucifixo na polia",              grupoMuscular: "Peito",              categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 87, nome: "Peck deck (voador)",              grupoMuscular: "Peito",              categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 88, nome: "Crossover",                       grupoMuscular: "Peito",              categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 89, nome: "Flexão de braços",                grupoMuscular: "Peito",              categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Tríceps
  { id: 90, nome: "Tríceps na polia (corda)",        grupoMuscular: "Tríceps",            categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 91, nome: "Tríceps na polia (barra)",        grupoMuscular: "Tríceps",            categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 92, nome: "Tríceps francês com barra",       grupoMuscular: "Tríceps",            categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 93, nome: "Tríceps francês com halter",      grupoMuscular: "Tríceps",            categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 94, nome: "Mergulho nas paralelas",          grupoMuscular: "Tríceps",            categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 95, nome: "Tríceps testa",                   grupoMuscular: "Tríceps",            categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 96, nome: "Kick back com halter",            grupoMuscular: "Tríceps",            categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Bíceps
  { id: 100, nome: "Rosca direta com barra",         grupoMuscular: "Bíceps",             categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 101, nome: "Rosca direta com halter",        grupoMuscular: "Bíceps",             categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 102, nome: "Rosca alternada",                grupoMuscular: "Bíceps",             categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 103, nome: "Rosca concentrada",              grupoMuscular: "Bíceps",             categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 104, nome: "Rosca scott",                    grupoMuscular: "Bíceps",             categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 105, nome: "Rosca martelo",                  grupoMuscular: "Bíceps",             categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 106, nome: "Rosca na polia",                 grupoMuscular: "Bíceps",             categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Abdômen
  { id: 110, nome: "Abdominal crunch",               grupoMuscular: "Abdômen",            categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 111, nome: "Crunch na polia",                grupoMuscular: "Abdômen",            categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 112, nome: "Abdominal remador",              grupoMuscular: "Abdômen",            categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 113, nome: "Elevação de pernas",             grupoMuscular: "Abdômen",            categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 114, nome: "Prancha frontal",                grupoMuscular: "Abdômen",            categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 115, nome: "Abdominal oblíquo",              grupoMuscular: "Abdômen",            categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 116, nome: "Abdominal canivete",             grupoMuscular: "Abdômen",            categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 117, nome: "Russian twist",                  grupoMuscular: "Abdômen",            categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 118, nome: "Rollout com rodinha",            grupoMuscular: "Abdômen",            categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 119, nome: "Dead bug",                       grupoMuscular: "Abdômen",            categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 120, nome: "Prancha lateral",                grupoMuscular: "Abdômen",            categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 121, nome: "Hollow body",                    grupoMuscular: "Abdômen",            categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 122, nome: "Elevação de pernas suspenso",    grupoMuscular: "Abdômen",            categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Adutor
  { id: 130, nome: "Cadeira adutora",                grupoMuscular: "Adutor",             categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 131, nome: "Adutor na polia em pé",          grupoMuscular: "Adutor",             categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 132, nome: "Adutor deitado com elástico",    grupoMuscular: "Adutor",             categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 133, nome: "Adutor unilateral na máquina",   grupoMuscular: "Adutor",             categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 134, nome: "Passada lateral (slide)",        grupoMuscular: "Adutor",             categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Lombar
  { id: 140, nome: "Hiperextensão na máquina",       grupoMuscular: "Lombar",             categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 141, nome: "Superman no solo",               grupoMuscular: "Lombar",             categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 142, nome: "Bom dia com barra",              grupoMuscular: "Lombar",             categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 143, nome: "Back extension no banco",        grupoMuscular: "Lombar",             categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 144, nome: "Deadlift convencional",          grupoMuscular: "Lombar",             categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 145, nome: "Bird dog",                       grupoMuscular: "Lombar",             categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 146, nome: "Prancha com extensão de braço",  grupoMuscular: "Lombar",             categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Antebraço
  { id: 150, nome: "Rosca punho com barra",          grupoMuscular: "Antebraço",          categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 151, nome: "Rosca punho inversa",            grupoMuscular: "Antebraço",          categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 152, nome: "Farmer walk",                    grupoMuscular: "Antebraço",          categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 153, nome: "Pronação e supinação c/ halter", grupoMuscular: "Antebraço",          categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 154, nome: "Squeeze de preensão",            grupoMuscular: "Antebraço",          categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Cardio
  { id: 160, nome: "Esteira — corrida",              grupoMuscular: "Cardio",             categoria: "Cardio",     imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 161, nome: "Esteira — caminhada inclinada",  grupoMuscular: "Cardio",             categoria: "Cardio",     imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 162, nome: "Bicicleta ergométrica",          grupoMuscular: "Cardio",             categoria: "Cardio",     imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 163, nome: "Elíptico",                       grupoMuscular: "Cardio",             categoria: "Cardio",     imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 164, nome: "Corda naval (battle rope)",      grupoMuscular: "Cardio",             categoria: "Cardio",     imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 165, nome: "Pular corda",                    grupoMuscular: "Cardio",             categoria: "Cardio",     imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 166, nome: "Remo ergométrico",               grupoMuscular: "Cardio",             categoria: "Cardio",     imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 167, nome: "Jumping jack",                   grupoMuscular: "Cardio",             categoria: "Cardio",     imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 168, nome: "Burpee",                         grupoMuscular: "Cardio",             categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 169, nome: "Mountain climber",               grupoMuscular: "Cardio",             categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Glúteo máximo — complementares
  { id: 170, nome: "Donkey kick no cross",           grupoMuscular: "Glúteo máximo",      categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 171, nome: "Frog pump",                      grupoMuscular: "Glúteo máximo",      categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 172, nome: "Avanço reverso",                 grupoMuscular: "Glúteo máximo",      categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 173, nome: "Step up no banco",               grupoMuscular: "Glúteo máximo",      categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Glúteo médio — complementares
  { id: 180, nome: "Clam shell com elástico",        grupoMuscular: "Glúteo médio",       categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 181, nome: "Hip hitch",                      grupoMuscular: "Glúteo médio",       categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 182, nome: "Abdução no banco 45°",           grupoMuscular: "Glúteo médio",       categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Posterior de coxa — complementares
  { id: 190, nome: "Nordic curl",                    grupoMuscular: "Posterior de coxa",  categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 191, nome: "Deadlift unilateral",            grupoMuscular: "Posterior de coxa",  categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 192, nome: "Leg curl no cross",              grupoMuscular: "Posterior de coxa",  categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Peito — complementares
  { id: 200, nome: "Supino na máquina",              grupoMuscular: "Peito",              categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 201, nome: "Supino declinado com barra",     grupoMuscular: "Peito",              categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 202, nome: "Flexão inclinada",               grupoMuscular: "Peito",              categoria: "Funcional",  imagem: null, youtube: "", favorito: false, tipo: "app" },

  // Deltóide posterior
  { id: 210, nome: "Pássaro com halter",             grupoMuscular: "Deltóide posterior", categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 211, nome: "Reverse peck deck",              grupoMuscular: "Deltóide posterior", categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
  { id: 212, nome: "Face pull com corda",            grupoMuscular: "Deltóide posterior", categoria: "Musculação", imagem: null, youtube: "", favorito: false, tipo: "app" },
];

const gruposMusculares = ["Todos", "Quadríceps", "Posterior de coxa", "Glúteo máximo", "Glúteo médio", "Adutor", "Panturrilha", "Lombar", "Latíssimo", "Upper back", "Deltóide", "Deltóide lateral", "Deltóide anterior", "Deltóide posterior", "Peito", "Tríceps", "Bíceps", "Antebraço", "Abdômen", "Cardio"];
const categorias = ["Todas", "Musculação", "Funcional", "Cardio", "Alongamento", "Mobilidade"];

function getYoutubeId(url: string) {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
  return match ? match[1] : null;
}

export default function ExerciciosPage() {
  const [exercicios, setExercicios] = useState<Exercicio[]>(exerciciosIniciais);
  const [busca, setBusca] = useState("");
  const [filtroTipo, setFiltroTipo] = useState<"todos" | "favoritos" | "app" | "meu">("todos");
  const [filtroGrupo, setFiltroGrupo] = useState("Todos");
  const [filtroCategoria, setFiltroCategoria] = useState("Todas");
  const [modalAberto, setModalAberto] = useState(false);
  const [previewExercicio, setPreviewExercicio] = useState<Exercicio | null>(null);

  // Form novo exercício
  const [form, setForm] = useState({ nome: "", grupoMuscular: "", categoria: "Musculação", youtube: "", imagem: null as string | null, video: null as string | null });
  const [salvando, setSalvando] = useState(false);
  const inputImagemRef = useRef<HTMLInputElement>(null);
  const inputVideoRef  = useRef<HTMLInputElement>(null);

  const setForm_ = (campo: string, valor: string | null) => setForm((p) => ({ ...p, [campo]: valor }));

  const handleImagem = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setForm_("imagem", ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setForm_("video", url);
  };

  const salvarExercicio = () => {
    if (!form.nome || !form.grupoMuscular) return;
    setSalvando(true);
    setTimeout(() => {
      setExercicios((prev) => [
        {
          id: Date.now(),
          nome: form.nome,
          grupoMuscular: form.grupoMuscular,
          categoria: form.categoria,
          imagem: form.imagem,
          youtube: form.youtube,
          video: form.video,
          favorito: false,
          tipo: "meu",
        },
        ...prev,
      ]);
      setForm({ nome: "", grupoMuscular: "", categoria: "Musculação", youtube: "", imagem: null, video: null });
      setSalvando(false);
      setModalAberto(false);
    }, 600);
  };

  const toggleFavorito = (id: number) => {
    setExercicios((prev) => prev.map((e) => (e.id === id ? { ...e, favorito: !e.favorito } : e)));
  };

  const filtrados = exercicios.filter((ex) => {
    const matchBusca = ex.nome.toLowerCase().includes(busca.toLowerCase()) || ex.grupoMuscular.toLowerCase().includes(busca.toLowerCase());
    const matchTipo = filtroTipo === "todos" ? true : filtroTipo === "favoritos" ? ex.favorito : ex.tipo === filtroTipo;
    const matchGrupo = filtroGrupo === "Todos" ? true : ex.grupoMuscular === filtroGrupo;
    const matchCat = filtroCategoria === "Todas" ? true : ex.categoria === filtroCategoria;
    return matchBusca && matchTipo && matchGrupo && matchCat;
  });

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-foreground">Banco de exercícios</h1>
        <button
          onClick={() => setModalAberto(true)}
          className="h-10 px-5 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors flex items-center gap-2"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Criar exercício
        </button>
      </div>

      {/* Busca */}
      <div className="relative">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar exercícios..."
          className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-surface text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors"
        />
      </div>

      {/* Filtro por tipo */}
      <div className="flex gap-2 flex-wrap">
        {([["todos", "Todos"], ["favoritos", "Favoritos"], ["app", "Exercícios do app"], ["meu", "Meus exercícios"]] as const).map(([val, label]) => (
          <button
            key={val}
            onClick={() => setFiltroTipo(val)}
            className={`h-9 px-4 rounded-lg text-sm font-medium transition-colors ${filtroTipo === val ? "bg-primary text-white" : "bg-surface-light border border-border text-muted hover:text-foreground"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Filtros dropdown */}
      <div className="flex gap-3 flex-wrap">
        <select
          value={filtroGrupo}
          onChange={(e) => setFiltroGrupo(e.target.value)}
          className="h-9 px-3 rounded-lg border border-border bg-surface text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
        >
          {gruposMusculares.map((g) => <option key={g}>{g}</option>)}
        </select>
        <select
          value={filtroCategoria}
          onChange={(e) => setFiltroCategoria(e.target.value)}
          className="h-9 px-3 rounded-lg border border-border bg-surface text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
        >
          {categorias.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button
          onClick={() => { setFiltroGrupo("Todos"); setFiltroCategoria("Todas"); setFiltroTipo("todos"); setBusca(""); }}
          className="h-9 px-3 rounded-lg text-sm text-muted hover:text-foreground transition-colors"
        >
          Limpar filtros
        </button>
        <span className="h-9 flex items-center text-sm text-muted ml-auto">{filtrados.length} exercícios</span>
      </div>

      {/* Lista de exercícios */}
      <div className="flex flex-col gap-2">
        {filtrados.length === 0 && (
          <div className="text-center py-16 text-muted text-sm">Nenhum exercício encontrado</div>
        )}
        {filtrados.map((ex) => {
          const ytId = getYoutubeId(ex.youtube);
          return (
            <div
              key={ex.id}
              className="bg-surface border border-border rounded-xl flex items-center gap-4 p-3 hover:shadow-sm transition-shadow"
            >
              {/* Thumbnail */}
              <button
                onClick={() => setPreviewExercicio(ex)}
                className="w-20 h-16 rounded-lg bg-surface-light flex items-center justify-center shrink-0 overflow-hidden relative group"
              >
                {ex.imagem ? (
                  <img src={ex.imagem} alt={ex.nome} className="w-full h-full object-cover" />
                ) : ytId ? (
                  <img src={`https://img.youtube.com/vi/${ytId}/mqdefault.jpg`} alt={ex.nome} className="w-full h-full object-cover" />
                ) : ex.video ? (
                  <div className="w-full h-full bg-black flex items-center justify-center">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="white" opacity="0.8">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                  </div>
                ) : (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
                    <path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z" />
                  </svg>
                )}
                {(ytId || ex.video) && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                  </div>
                )}
              </button>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="font-bold text-foreground text-sm">{ex.nome}</p>
                <div className="flex gap-1.5 mt-1 flex-wrap">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-surface-light border border-border text-muted">{ex.grupoMuscular}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-surface-light border border-border text-muted">{ex.categoria}</span>
                  {ex.tipo === "meu" && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary">Meu</span>
                  )}
                </div>
              </div>

              {/* Ações */}
              <div className="flex items-center gap-2 shrink-0">
                {ex.youtube && (
                  <a href={ex.youtube} target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-light transition-colors text-muted hover:text-red-500">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                  </a>
                )}
                <button
                  onClick={() => toggleFavorito(ex.id)}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-light transition-colors ${ex.favorito ? "text-primary" : "text-muted"}`}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill={ex.favorito ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal criar exercício */}
      {modalAberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModalAberto(false)} />
          <div className="relative bg-surface border border-border rounded-2xl p-6 w-full max-w-lg mx-4 flex flex-col gap-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-foreground text-lg">Criar exercício</h3>
              <button onClick={() => setModalAberto(false)} className="text-muted hover:text-foreground transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Nome */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Nome do exercício *</label>
              <input
                type="text"
                value={form.nome}
                onChange={(e) => setForm_("nome", e.target.value)}
                placeholder="Ex: Agachamento búlgaro"
                className="w-full h-10 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            {/* Grupo muscular */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Grupo muscular *</label>
              <select
                value={form.grupoMuscular}
                onChange={(e) => setForm_("grupoMuscular", e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
              >
                <option value="">Selecione o grupo</option>
                {gruposMusculares.filter((g) => g !== "Todos").map((g) => <option key={g}>{g}</option>)}
              </select>
            </div>

            {/* Categoria */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Categoria</label>
              <div className="flex gap-2 flex-wrap">
                {categorias.filter((c) => c !== "Todas").map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setForm_("categoria", cat)}
                    className={`h-8 px-3 rounded-lg border text-xs font-medium transition-colors ${form.categoria === cat ? "bg-primary border-primary text-white" : "border-border text-muted hover:border-primary hover:text-primary"}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Link YouTube */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Link do YouTube</label>
              <div className="relative">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="#ef4444" className="absolute left-3 top-1/2 -translate-y-1/2">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
                <input
                  type="url"
                  value={form.youtube}
                  onChange={(e) => setForm_("youtube", e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              {form.youtube && getYoutubeId(form.youtube) && (
                <img
                  src={`https://img.youtube.com/vi/${getYoutubeId(form.youtube)}/mqdefault.jpg`}
                  alt="preview"
                  className="w-full h-36 object-cover rounded-lg mt-1"
                />
              )}
            </div>

            {/* Upload de vídeo local */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Vídeo do exercício (local)</label>
              <input ref={inputVideoRef} type="file" accept="video/*" onChange={handleVideo} className="hidden" />
              {form.video ? (
                <div className="relative rounded-lg overflow-hidden bg-black">
                  <video src={form.video} controls className="w-full max-h-48 object-contain" />
                  <button
                    onClick={() => setForm_("video", null)}
                    className="absolute top-2 right-2 w-7 h-7 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => inputVideoRef.current?.click()}
                  className="w-full h-24 rounded-lg border-2 border-dashed border-border hover:border-primary text-muted hover:text-primary transition-colors flex flex-col items-center justify-center gap-2 text-sm"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>
                  </svg>
                  Clique para fazer upload do vídeo
                </button>
              )}
            </div>

            {/* Upload de imagem */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Imagem do exercício</label>
              <input ref={inputImagemRef} type="file" accept="image/*" onChange={handleImagem} className="hidden" />
              {form.imagem ? (
                <div className="relative">
                  <img src={form.imagem} alt="preview" className="w-full h-36 object-cover rounded-lg" />
                  <button
                    onClick={() => setForm_("imagem", null)}
                    className="absolute top-2 right-2 w-7 h-7 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => inputImagemRef.current?.click()}
                  className="w-full h-24 rounded-lg border-2 border-dashed border-border hover:border-primary text-muted hover:text-primary transition-colors flex flex-col items-center justify-center gap-2 text-sm"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
                  </svg>
                  Clique para fazer upload da imagem
                </button>
              )}
            </div>

            {/* Botões */}
            <div className="flex gap-2 pt-1">
              <button onClick={() => setModalAberto(false)} className="flex-1 h-10 rounded-lg border border-border text-sm text-muted hover:bg-surface-light transition-colors">
                Cancelar
              </button>
              <button
                onClick={salvarExercicio}
                disabled={!form.nome || !form.grupoMuscular || salvando}
                className="flex-1 h-10 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {salvando ? (
                  <><svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg> Salvando...</>
                ) : "Salvar exercício"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal preview exercício */}
      {previewExercicio && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60" onClick={() => setPreviewExercicio(null)} />
          <div className="relative bg-surface border border-border rounded-2xl w-full max-w-md mx-4 overflow-hidden shadow-2xl">
            {previewExercicio.video ? (
              <div className="bg-black">
                <video src={previewExercicio.video} controls autoPlay className="w-full max-h-72 object-contain" />
              </div>
            ) : previewExercicio.youtube && getYoutubeId(previewExercicio.youtube) ? (
              <div className="aspect-video">
                <iframe
                  src={`https://www.youtube.com/embed/${getYoutubeId(previewExercicio.youtube)}`}
                  className="w-full h-full"
                  allowFullScreen
                />
              </div>
            ) : previewExercicio.imagem ? (
              <img src={previewExercicio.imagem} alt={previewExercicio.nome} className="w-full h-48 object-cover" />
            ) : (
              <div className="w-full h-32 bg-surface-light flex items-center justify-center">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
                  <path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z" />
                </svg>
              </div>
            )}
            <div className="p-5">
              <h3 className="font-bold text-foreground text-lg">{previewExercicio.nome}</h3>
              <div className="flex gap-2 mt-2">
                <span className="text-xs px-2 py-1 rounded-full bg-surface-light border border-border text-muted">{previewExercicio.grupoMuscular}</span>
                <span className="text-xs px-2 py-1 rounded-full bg-surface-light border border-border text-muted">{previewExercicio.categoria}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
