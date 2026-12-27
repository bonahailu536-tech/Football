// Add a club: copy one block. Player order: GK,RB,CB,CB,LB,CDM,CM,RW,CAM,LW,ST
// Player: [name, number, nationality, speed, shooting, passing, dribbling, defending, strength]
// Numbers and ratings are editable sample data.
const TEAMS={
ars:{name:"Arsenal",code:"ARS",color:0xdb0007,form:"4-2-3-1",players:[
["David Raya",1,"ESP",55,30,80,50,86,75],["Ben White",4,"ENG",78,50,79,75,83,77],["Gabriel Magalhães",6,"BRA",75,55,70,62,88,86],["Ezri Konsa",2,"ENG",79,40,73,68,83,81],["Piero Hincapié",5,"ECU",81,45,75,73,82,80],
["Declan Rice",41,"ENG",77,72,84,79,85,85],["Bruno Guimarães",39,"BRA",72,74,86,84,79,81],["Noni Madueke",20,"ENG",88,76,75,86,40,70],["Martin Ødegaard",8,"NOR",76,80,90,89,62,65],["Christos Tzolis",19,"GRE",86,79,76,83,40,70],["Kai Havertz",29,"GER",79,81,80,82,55,78]]},
mun:{name:"Manchester United",code:"MUN",color:0xffb81c,form:"4-2-3-1",players:[
["Senne Lammens",31,"BEL",55,25,74,45,82,78],["Diogo Dalot",2,"POR",82,62,77,77,78,77],["Noussair Mazraoui",3,"MAR",78,52,78,81,79,72],["Harry Maguire",5,"ENG",55,55,70,62,81,87],["Luke Shaw",23,"ENG",74,55,81,78,78,77],
["Kobbie Mainoo",37,"ENG",74,68,81,85,74,73],["Andrey Santos",17,"BRA",76,68,79,79,76,76],["Bryan Mbeumo",19,"CMR",86,83,80,84,45,75],["Bruno Fernandes",8,"POR",70,85,91,83,65,72],["Mason Mount",7,"ENG",75,76,81,80,62,66],["Marcus Rashford",10,"ENG",89,82,76,84,40,76]]},
mci:{name:"Manchester City",code:"MCI",color:0x6cabdd,form:"4-2-3-1",players:[
["Gianluigi Donnarumma",25,"ITA",55,25,72,45,89,84],["Matheus Nunes",27,"POR",85,65,79,82,73,75],["Abdukodir Khusanov",45,"UZB",90,38,68,64,79,80],["Marc Guéhi",15,"ENG",77,45,75,70,85,82],["Joško Gvardiol",24,"CRO",81,68,78,78,84,84],
["Elliot Anderson",8,"ENG",77,70,83,82,79,80],["Ayyoub Bouaddi",32,"MAR",72,60,83,81,77,73],["Iliman Ndiaye",10,"SEN",84,78,77,87,45,70],["Enzo Fernández",17,"ARG",72,78,87,82,73,75],["Jérémy Doku",11,"BEL",93,74,77,91,35,68],["Erling Haaland",9,"NOR",89,94,70,80,45,91]]}
};
const FORMS={ // [forward, side] in metres
"4-3-3":[[-50,0],[-32,22],[-36,8],[-36,-8],[-32,-22],[-22,0],[-12,11],[5,22],[-12,-11],[5,-22],[10,0]],
"4-2-3-1":[[-50,0],[-32,22],[-36,8],[-36,-8],[-32,-22],[-22,8],[-22,-8],[-4,20],[-6,0],[-4,-20],[9,0]],
"4-4-2":[[-50,0],[-32,22],[-36,8],[-36,-8],[-32,-22],[-18,7],[-18,-7],[-12,22],[7,7],[-12,-22],[7,-7]],
"3-5-2":[[-50,0],[-20,25],[-36,12],[-37,0],[-36,-12],[-23,0],[-14,9],[-20,-25],[-14,-9],[7,-7],[7,7]],
"5-3-2":[[-50,0],[-29,26],[-37,11],[-38,0],[-37,-11],[-29,-26],[-17,11],[-17,0],[-17,-11],[7,7],[7,-7]]};
