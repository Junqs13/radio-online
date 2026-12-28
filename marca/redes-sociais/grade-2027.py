# Grade 2027 da Antena Rock: definição e geração do SQL
import json
P = {  # chave: (título, categoria, descrição, cor, pastas)
 'madrugada': ('Madrugada Antena Rock', 'Rock', 'Rotação geral com o acervo inteiro durante a madrugada.', '#6d28d9', None),
 'mix': ('Antena Rock Mix', 'Rock', 'Rotação geral com o acervo inteiro.', '#dc2626', None),
 'cafe': ('Café com Rock', 'Classic Rock', 'Clássicos internacionais e anos 70 para começar o dia.', '#f59e0b', 'Clássicos Internacionais|Rock Anos 70'),
 'ci': ('Clássicos Internacionais', 'Classic Rock', 'Clássicos do rock internacional.', '#ea580c', 'Clássicos Internacionais'),
 'r70': ('Rock Anos 70', 'Rock / Anos 70', 'Rock, punk e glam dos anos 70, com David Bowie.', '#ca8a04', 'Rock Anos 70|David Bowie'),
 'nac': ('Rock Nacional', 'Rock Brasileiro', 'Clássicos do rock brasileiro.', '#16a34a', 'Clássicos Nacionais'),
 'elvis': ('Especial Elvis Presley', 'Rock and Roll', 'Uma hora só de Elvis Presley, de segunda a sexta.', '#be123c', 'Elvis Presley'),
 'pesado': ('Pesado', 'Heavy Metal', 'Iron Maiden, Megadeth e Black Sabbath.', '#475569', 'Iron Maiden|Megadeth|Black Sabbath'),
 'arena': ('Arena Rock', 'Hard Rock', 'Kiss, Def Leppard e Queen.', '#db2777', 'Kiss|Def Leppard|Queen'),
 'brit': ('Rock Britânico', 'Rock Britânico', 'Queen, David Bowie, The Smiths, Coldplay e Def Leppard.', '#2563eb', 'Queen|David Bowie|The Smiths|Coldplay|Def Leppard'),
 'n90': ('Anos 90', 'Grunge / Alternativo', 'Alice In Chains, The Smashing Pumpkins e Red Hot Chili Peppers.', '#0891b2', 'Alice In Chains|The Smashing Pumpkins|Red Hot Chili Peppers'),
 'volta': ('Volta pra Casa', 'Rock', 'Clássicos e hard rock para a hora do trânsito.', '#e11d48', 'Clássicos Internacionais|Kiss|Def Leppard|Queen|Red Hot Chili Peppers'),
 'sextou': ('Sextou Rock', 'Hard Rock / Punk', 'Arena rock, Ramones e Red Hot Chili Peppers para abrir o fim de semana.', '#c026d3', 'Kiss|Def Leppard|Queen|Ramones|Red Hot Chili Peppers'),
 'baile': ('Baile do Rock', 'Rock', 'Elvis, anos 70 e hard rock para o sábado à noite.', '#9333ea', 'Elvis Presley|Rock Anos 70|Kiss|Queen|Ramones|Def Leppard'),
}
BANDAS = {'Alice In Chains': '#3f6212', 'Black Sabbath': '#57534e', 'Coldplay': '#0369a1', 'David Bowie': '#b45309', 'Def Leppard': '#86198f',
          'Iron Maiden': '#1e293b', 'Kiss': '#9f1239', 'Megadeth': '#334155', 'Queen': '#a16207', 'Ramones': '#15803d',
          'Red Hot Chili Peppers': '#c2410c', 'The Smashing Pumpkins': '#0e7490', 'The Smiths': '#4338ca'}
for b, c in BANDAS.items():
    P['esp:' + b] = ('Especial ' + b, 'Especial', f'Meia hora só de {b}.', c, b)

# 23h de cada dia (0 = domingo) e especiais da madrugada (01h e 04h, já depois da meia-noite daquele dia)
NOITE = {0: 'Black Sabbath', 1: 'Coldplay', 2: 'Iron Maiden', 3: 'The Smiths', 4: 'Red Hot Chili Peppers', 5: 'Kiss', 6: 'Queen'}
MADRUGADA = {0: ('David Bowie', 'Megadeth'), 1: ('Alice In Chains', 'Def Leppard'), 2: ('Ramones', 'The Smashing Pumpkins'),
             3: ('Megadeth', 'David Bowie'), 4: ('Def Leppard', 'Alice In Chains'), 5: ('The Smashing Pumpkins', 'The Smiths'),
             6: ('Ramones', 'Black Sabbath')}
TARDE = {1: ('r70', 'brit', 'arena'), 2: ('brit', 'pesado', 'n90'), 3: ('r70', 'n90', 'pesado'), 4: ('brit', 'n90', 'arena'), 5: ('r70', 'pesado', None)}

def dia(d):
    a, b = MADRUGADA[d]
    s = [('01:00', '01:30', 'esp:' + a), ('01:30', '04:00', 'madrugada'), ('04:00', '04:30', 'esp:' + b), ('04:30', '06:00', 'madrugada')]
    if 1 <= d <= 5:
        t13, t15, t19 = TARDE[d]
        s += [('06:00', '09:00', 'cafe'), ('09:00', '11:00', 'mix'), ('11:00', '12:00', 'elvis')]
        # rock nacional seg, qua e sex (o acervo nacional tem menos de 1 h); ter e qui a tarde começa ao meio-dia
        s += [('12:00', '13:00', 'nac'), ('13:00', '15:00', t13)] if d in (1, 3, 5) else [('12:00', '15:00', t13)]
        s += [('15:00', '17:00', t15), ('17:00', '19:00', 'volta')]
        s += [('19:00', '22:00', 'sextou'), ('22:00', '23:00', 'mix')] if d == 5 else [('19:00', '21:00', t19), ('21:00', '23:00', 'mix')]
    elif d == 6:
        s += [('06:00', '09:00', 'ci'), ('09:00', '12:00', 'r70'), ('12:00', '13:00', 'nac'), ('13:00', '16:00', 'pesado'),
              ('16:00', '19:00', 'arena'), ('19:00', '23:00', 'baile')]
    else:
        s += [('06:00', '10:00', 'ci'), ('10:00', '12:00', 'n90'), ('12:00', '13:00', 'nac'), ('13:00', '17:00', 'mix'),
              ('17:00', '20:00', 'r70'), ('20:00', '23:00', 'pesado')]
    s += [('23:00', '23:30', 'esp:' + NOITE[d]), ('23:30', '01:00', 'madrugada')]
    return s

GRADE = {d: dia(d) for d in range(7)}

def q(v):
    return 'NULL' if v is None else "'" + v.replace("'", "''") + "'"

L = ["-- Grade 2027 da Antena Rock, no ar a partir de 1º de janeiro de 2027 (00:00, horário de Brasília).",
     "-- Gerada por marca/redes-sociais/grade-2027.py. Apaga os programas e a grade atual e cria de novo; o histórico do que tocou fica.",
     "-- Para agendar a troca: sudo /opt/radio-online/infra/server/agendar-grade-2027.sh",
     "BEGIN;", 'DELETE FROM "ProgramSlot";', 'DELETE FROM "Program";',
     'CREATE TEMP TABLE ids (k text PRIMARY KEY, id int) ON COMMIT DROP;']
for k, (t, cat, desc, cor, pasta) in P.items():
    L.append(f'WITH p AS (INSERT INTO "Program" (title, host, category, description, color, "mediaFolder") VALUES ({q(t)}, \'Auto-DJ\', {q(cat)}, {q(desc)}, {q(cor)}, {q(pasta)}) RETURNING id) INSERT INTO ids SELECT {q(k)}, id FROM p;')
L += ["UPDATE \"MediaItem\" SET \"programId\" = (SELECT id FROM ids WHERE k = 'esp:Black Sabbath') WHERE filename IN ('Rock Anos 70/Black Sabbath - Paranoid.mp3', 'Rock Anos 70/Black Sabbath - Changes.mp3');",
      "UPDATE \"MediaItem\" SET \"programId\" = (SELECT id FROM ids WHERE k = 'esp:David Bowie') WHERE filename IN ('Rock Anos 70/David Bowie - Suffragette City.mp3');",
      "UPDATE \"MediaItem\" SET \"programId\" = (SELECT id FROM ids WHERE k = 'esp:Queen') WHERE filename IN ('Rock Anos 70/Queen - Bohemian Rhapsody.mp3');",
      "UPDATE \"MediaItem\" SET \"programId\" = (SELECT id FROM ids WHERE k = 'esp:Ramones') WHERE filename IN ('Rock Anos 70/Ramones - I Wanna Be Sedated.mp3');"]
for d in range(7):
    for a, b, k in GRADE[d]:
        L.append(f'INSERT INTO "ProgramSlot" ("programId", "dayOfWeek", "startTime", "endTime") VALUES ((SELECT id FROM ids WHERE k = {q(k)}), {d}, {q(a)}, {q(b)});')
L += ['SELECT count(*) AS programas FROM "Program";', 'SELECT count(*) AS blocos FROM "ProgramSlot";', 'COMMIT;']
open('/home/claude/radio-online/infra/server/grade-2027.sql', 'w').write('\n'.join(L) + '\n')

# conferência: cobertura da semana inteira, sem buracos nem sobreposição
cob = [0] * (7 * 1440)
def m(h): a, b = map(int, h.split(':')); return a * 60 + b
for d in range(7):
    for a, b, k in GRADE[d]:
        s, e = d * 1440 + m(a), d * 1440 + m(b)
        if e <= s: e += 1440
        for x in range(s, e): cob[x % (7 * 1440)] += 1
print('vazios', cob.count(0), 'sobrepostos', sum(1 for c in cob if c > 1))
DIAS = 'Domingo Segunda Terça Quarta Quinta Sexta Sábado'.split()
json.dump({'inicio': '2027-01-01', 'programas': {k: dict(titulo=v[0], categoria=v[1], descricao=v[2], cor=v[3], pastas=v[4]) for k, v in P.items()},
           'grade': {DIAS[d]: [dict(inicio=a, fim=b, programa=P[k][0], chave=k) for a, b, k in GRADE[d]] for d in range(7)}},
          open('/home/claude/radio-online/marca/redes-sociais/grade-2027.json', 'w'), ensure_ascii=False, indent=1)
for d in [1, 2, 5, 6, 0]:
    print(DIAS[d], ' | '.join(f'{a} {P[k][0]}' for a, b, k in GRADE[d]))
