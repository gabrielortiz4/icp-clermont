(function () {
  'use strict';

  /* ================================================================ */
  /* Text (Spanish first, English toggle)                             */
  /* ================================================================ */
  var T = {
    es: {
      other: 'English', loading: 'Cargando…', refresh: 'Actualizar', back: 'Volver', save: 'Guardar', cancel: 'Cancelar', yes: 'Sí', no: 'No', done: 'Listo',
      men: 'Caballero', women: 'Dama', youth: 'Joven',
      whoAll: 'Todos votan', whoMen: 'Solo Caballeros', whoWomen: 'Solo Damas', whoYouth: 'Solo Jóvenes',
      listMen: 'Caballeros', listWomen: 'Damas', listYouth: 'Jóvenes',
      voteFor: function (n) { return n === 1 ? 'Vote por 1' : 'Vote por hasta ' + n; },
      // registration
      regTitle: 'Registro de miembros',
      regIntro: 'Regístrese antes del día de la votación. Si ya está registrado(a), puede actualizar sus datos.',
      regNew: 'Registrarme por primera vez', regUpdate: 'Actualizar mis datos',
      regClosed: 'El registro está cerrado por ahora. Hable con la secretaría de la iglesia.',
      fName: 'Nombre y apellidos', fNamePh: 'Ej.: María Rodríguez Vega',
      fPhone: 'Teléfono celular', fPhonePh: '(352) 555-1234',
      fPhoneKeep: function (d) { return 'Termina en ' + d + '. Déjelo en blanco para no cambiarlo.'; },
      fGender: 'Soy', fMan: 'Hombre', fWoman: 'Mujer',
      fYouth: 'Soy de los Jóvenes', fYouthHelp: 'Los Jóvenes votan en la Lista de los Jóvenes, no en Caballeros ni Damas.',
      fAddress: 'Dirección', fAddressPh: 'Calle, ciudad', fAddressKeep: 'Si ya la dio antes, puede dejarla en blanco.',
      fAddrHelp: 'La iglesia la usa para enviarle correspondencia.', fStreet: 'Calle y número', fStreetPh: '123 Main St', fApt: 'Apartamento o unidad (si tiene)',
      fCity: 'Ciudad', fCityPh: 'Clermont', fState: 'Estado', fZip: 'Código postal', fZipPh: '34711',
      fRun: '¿Desea postularse para algún puesto? (opcional)',
      fRunHelp: 'Marque los puestos para los que quiere ser candidato(a).',
      fRunPick: 'Escoja primero Hombre o Mujer para ver los puestos.',
      regSubmit: 'Enviar mi registro', sending: 'Enviando…',
      regDoneTitle: '¡Gracias! Recibimos su registro.',
      regDoneBody: 'Uno de los líderes lo revisará. Si el día de la votación todavía no está aprobado(a), un líder lo aprobará al entrar.',
      regDoneApproved: 'Su nombre está en la lista de miembros, así que ya está aprobado(a). Podrá votar el día de la elección.',
      onList: '✓ En la lista de miembros', notOnList: '✗ No está en la lista', listAmbiguous: '? Parecido a varios nombres', listUsed: 'Ese nombre ya tiene registro',
      approveListed: function (n) { return 'Aprobar los que están en la lista (' + n + ')'; }, approvedListed: function (n) { return n + ' aprobados.'; },
      lookTitle: 'Actualizar mis datos', lookHelp: 'Escriba su nombre y los últimos 4 dígitos de su teléfono como los registró.',
      fDigits: 'Últimos 4 dígitos de su teléfono', cont: 'Continuar', checking: 'Verificando…',
      updSubmit: 'Guardar cambios', updDoneTitle: 'Sus datos fueron guardados.',
      updPending: 'Como cambió su nombre o sus 4 números, un líder debe aprobarlo de nuevo.',
      updOk: 'No necesita hacer nada más.',
      // voting
      closedTitle: 'La votación no está abierta', closedBody: 'Cuando los líderes abran la votación en la reunión, esta pantalla le dejará entrar.',
      signTitle: 'Entrar a votar', signHelp: 'Escriba su nombre como se registró. Si no se registró, escriba su nombre y los últimos 4 números de su teléfono: si está en la lista de miembros entra enseguida; si no, un líder lo aprueba.',
      fGroup: 'Voto como', fRoom: 'Código de la sala', fRoomHelp: 'Son los 4 números que aparecen en la pantalla de la iglesia.',
      enter: 'Entrar',
      hello: function (n) { return 'Dios le bendiga, ' + n; },
      regOnly: 'Solo necesitamos su nombre, sus apellidos y los últimos 4 números de su teléfono.',
      fFirst: 'Nombre(s)', fFirstPh: 'Ej.: María', fLast: 'Apellido(s)', fLastPh: 'Ej.: Rodríguez Vega',
      fDigitsHelp: 'Use estos mismos 4 números el día de la votación.', fDigitsKeep: function (d) { return 'Déjelo en blanco para seguir usando ' + d + '.'; },
      addPartner: 'Registrar también a mi esposo(a)', addPartnerHelp: 'Para un matrimonio: los dos quedan registrados juntos.',
      partnerTitle: 'Su esposo(a)', samePhone: 'Usa mi mismo teléfono (los mismos 4 números)', fPartnerDigits: 'Últimos 4 números de su teléfono', partnerErr: 'Esposo(a): ',
      regDoneTwo: 'Quedaron registrados:', regIsApproved: 'aprobado(a)', regIsPending: 'un líder lo revisará',
      doorWaitTitle: 'Un momento, por favor', doorWaitBody: 'Uno de los líderes tiene que aprobar su entrada. No cierre esta página: entra sola cuando lo aprueben.', doorCancel: 'Cancelar',
      addSpouse: '+ Mi esposo(a) vota en este mismo teléfono', addSpouseTitle: 'Agregar a su esposo(a)',
      addSpouseHelp: 'Escriba su nombre y los últimos 4 números con los que se registró (pueden ser los mismos de usted).',
      alsoHere: function (n, g) { return 'También vota en este teléfono: ' + n + ' · ' + g; }, ballotFor: function (n) { return 'Voto de ' + n; },
      spouseWaiting: function (n) { return 'Esperando que un líder apruebe a ' + n + '…'; },
      doorTitle: function (n) { return n === 1 ? '1 persona espera en la puerta' : n + ' personas esperan en la puerta'; },
      doorWhy: { pending: 'Registrado, sin aprobar', nomatch: 'No está en la Lista de miembros', ambiguous: 'Se parece a varios nombres de la Lista', used: 'Ese nombre de la Lista ya tiene registro', nolist: 'No hay Lista de miembros' },
      doorSame: 'Mismos 4 números que:', doorYes: 'Dejar entrar', doorNo: 'No', doorNoQ: '¿No dejar entrar a esta persona?', doorNoBody: 'Su teléfono le dirá que hable con un líder.', doorLetIn: 'Listo: ya puede votar.',
      wPartial: 'Parcial: en la Lista, sin registro', wDoor: 'Aprobado en la puerta', partialCount: function (n) { return n + ' parcial'; },
      waitTitle: 'Esperando el próximo puesto…', waitBody: 'Deje esta pantalla abierta. Cuando empiece una votación aparecerá aquí sola.',
      signOutVoter: 'Salir', signOutQ: '¿Salir?', signOutBody: 'Tendrá que entrar de nuevo para seguir votando.',
      notYours: function (who) { return 'Esta votación es solo para ' + who + '. Espere el próximo puesto.'; },
      notYoursProp: function (who) { return 'Las propuestas para este puesto son solo para ' + who + '.'; },
      propTitle: 'Proponga un nombre', propHelp: 'Escriba el nombre completo de la persona que usted propone para este puesto.',
      propPh: 'Ej.: Hno. Juan Pérez', propBtn: 'Proponer', propChange: 'Cambiar mi propuesta',
      propSent: '✓ ¡Gracias! Su propuesta fue recibida.', propFix: 'Puede cambiarla hasta que se acabe el tiempo.',
      propClosedTitle: 'Candidatos para este puesto', propClosedBody: 'Los líderes están confirmando los nombres propuestos.', propNone: 'Los líderes están confirmando los nombres…',
      propOpen: 'Propuestas abiertas', propOnScreen: 'Escriba un nombre en su teléfono',
      nomTitle: 'Sus nominaciones', nomHelp: 'Para cada puesto puede nominar a una persona, o a nadie. Es opcional. Cuando envía una nominación, ya no se puede cambiar.',
      nomSent: '✓ Enviada', nomConfirmQ: function (n) { return '¿Nominar a ' + n + '?'; }, nomConfirmBody: function (p) { return 'Para: ' + p + '. Después de enviarla, no se puede cambiar.'; }, nomConfirmYes: 'Sí, enviar',
      nomsSkip: function (n) { return n + (n === 1 ? ' persona nominó' : ' personas nominaron') + ' para este puesto. Si empieza la votación sin cerrar las nominaciones, no se usarán.'; },
      nomNobody: 'Nadie / No sé', nomChoose: 'Escoger', nomChange: 'Cambiar', nomDone: 'Listo', nomSaved: '✓ Guardado',
      nomSaveFail: 'No se pudo guardar. Intente otra vez.', nomSearch: 'Buscar nombre…', nomNoMatch: 'Ningún nombre coincide.',
      nomFor: 'Nominar para', nomMineBtn: 'Nominar o ver mis nominaciones', nomCount: function (a, b) { return 'Mis nominaciones: ' + a + ' de ' + b; },
      nomNoneOpen: 'Ya no hay nominaciones abiertas para usted.', projNoms: 'Al entrar, escoja sus nominaciones en el teléfono',
      incTitle: 'Su puesto actual', incAsk: 'Usted ocupa este puesto ahora. ¿Quiere que le consideren otra vez en esta elección?',
      incStay: 'Sí, quiero seguir', incLeave: 'No, pido que me retiren', incChange: 'Cambiar mi respuesta',
      incAnsStay: '✓ Usted pidió seguir. Un líder lo confirmará.', incAnsLeave: '✓ Usted pidió que le retiren. Un líder lo confirmará.',
      incConfStay: 'Confirmado: usted sigue en la boleta.', incConfLeave: 'Confirmado: usted no correrá para este puesto.',
      sendVote: 'Enviar mi voto', voteSent: '✓ ¡Gracias por votar! Su voto fue recibido.',
      voteFix: '¿Se equivocó? Toque otro nombre y luego "Cambiar mi voto" antes de que se acabe el tiempo.',
      voteNotChanged: 'Todavía cuenta su voto anterior. Toque "Cambiar mi voto" para guardar el cambio.',
      changeVote: 'Cambiar mi voto', pickFirst: 'Toque un nombre primero.',
      maxReached: function (n) { return 'Ya escogió ' + n + '. Toque uno escogido para quitarlo.'; },
      timeUp: 'Se acabó el tiempo', timeUpBody: 'Espere el próximo puesto.',
      seconds: 'segundos',
      closedRound: function (p) { return 'Votación cerrada: ' + p; },
      meetingOver: 'La reunión de votación terminó. ¡Gracias por participar!',
      // results
      resultsTitle: 'Resultados', voters: function (n) { return n + ' votante' + (n === 1 ? '' : 's'); },
      votes: function (n) { return n + ' voto' + (n === 1 ? '' : 's'); },
      elected: 'Electo(a)', tie: 'Empate', pending: 'Por votar', tieNeeds: 'Empate: falta desempate', noVotes: 'Nadie votó',
      winWord: function (who, n) { return who === 'women' ? (n > 1 ? 'Electas' : 'Electa') : (n > 1 ? 'Electos' : (who === 'men' ? 'Electo' : 'Electo(a)')); },
      winTie: 'Empate', winTieBody: 'Habrá una nueva votación entre:', winEmpty: 'Nadie votó en este puesto.',
      winNext: 'Espere el próximo puesto.', winNote: 'Los miembros y la pantalla solo ven el nombre del ganador, nunca los votos.',
      // staff
      staffLink: 'Líderes', staffTitle: 'Mesa de líderes', pinLabel: 'Su código personal', signOut: 'Salir',
      staffOutQ: '¿Salir de la mesa de líderes?', staffOutBody: 'La votación sigue en los teléfonos. Para volver tendrá que escribir su código otra vez.',
      roleDirector: 'Director', rolePastor: 'Pastor', roleSecretary: 'Secretario(a)', roleTreasurer: 'Tesorero(a)',
      tLive: 'Reunión', tMembers: 'Miembros', tResults: 'Resultados',
      openMeeting: 'Abrir la reunión de votación', openMeetingQ: '¿Abrir la reunión de votación?',
      openMeetingBody: 'Se crea un código de sala nuevo. Muéstrelo en la pantalla para que los presentes puedan entrar.',
      waitMeeting: 'El Pastor o el Director abre la reunión de votación.',
      newCode: 'Nuevo código', newCodeQ: '¿Cambiar el código de la sala?', newCodeBody: 'Los que ya entraron siguen dentro. Los que entren ahora necesitan el código nuevo.',
      presentOpen: 'Ver quién entró', presentClose: 'Ocultar la lista', presentNone: 'Nadie ha entrado todavía.',
      signedTimes: function (n) { return 'Entró ' + n + ' veces'; }, kick: 'Sacar', kickQ: function (n) { return '¿Sacar a ' + n + '?'; },
      kickBody: 'Su teléfono sale de la votación y no podrá entrar de nuevo hasta que un líder lo permita.', kickedTitle: 'Sacados', allow: 'Permitir de nuevo',
      actaBtn: 'Imprimir acta de elección', actaTitle: 'Acta de elección', actaOpened: 'Apertura', actaClosed: 'Cierre', actaStillOpen: 'Reunión abierta',
      actaPresent: 'Presentes', actaVoters: function (n) { return 'Votantes: ' + n; }, actaRounds: function (n) { return n + ' votaciones; cuenta la última'; },
      actaTie: 'Desempate', actaManual: function (w) { return 'Registrado a mano por ' + w; }, actaDeclared: function (w) { return 'Único candidato, moción secundada. Declarado electo por el ' + w; }, actaNotVoted: 'No se votó', actaCand: 'Candidato(a)', actaVotesH: 'Votos',
      actaSign: 'Firma', actaGenerated: 'Generado', actaElected: 'Electo(a)',
      manualTitle: 'Registrar resultado a mano', manualHelp: 'Solo si falla el internet y votaron a mano. Marque quién ganó.', manualSave: 'Guardar resultado',
      manualQ: '¿Guardar este resultado?', manualBody: function (n) { return n + ' quedará como ganador(a) de este puesto.'; }, manualPick: 'Marque al menos un nombre.',
      manualBy: function (w) { return 'Registrado a mano por ' + w + '.'; }, declaredBy: function (w) { return 'Único candidato. Declarado electo por el ' + w + ' después de la moción secundada.'; },
      declareBtn: function (n) { return n > 1 ? 'Declarar electos (sin votación)' : 'Declarar electo(a) (sin votación)'; }, declareQ: function (names) { return '¿Declarar electo(a) a ' + names + '?'; },
      declareBody: 'Hágalo después de que un miembro secunde la moción. No se vota en este puesto.', declareYes: 'Sí, declarar', declareHint: 'Un solo candidato: después de la moción secundada, el Pastor lo declara electo sin votación.',
      unfilledSeat: function (n) { return n === 1 ? '1 lugar sin llenar' : n + ' lugares sin llenar'; }, actaUnfilled: function (n) { return 'Puestos sin llenar: ' + n + '. Hay que llenarlos después.'; }, tileCands: function (n) { return n === 1 ? '1 candidato' : n + ' candidatos'; }, tileNoCands: 'Sin candidatos todavía', tileWaiting: 'por aprobar',
      closeMeeting: 'Cerrar la reunión', closeMeetingQ: '¿Cerrar la reunión de votación?',
      closeMeetingBody: 'Nadie más podrá entrar ni votar. Se guarda la lista de asistencia.',
      roomCode: 'Código de la sala', present: 'Presentes',
      projector: 'Modo pantalla (proyector)', exitProjector: 'Salir de pantalla',
      tvProgress: function (i, n) { return 'Puesto ' + i + ' de ' + n; }, tvSeconds: 'segundos', tvCounting: '¡Tiempo! Contando los votos…',
      tvVoteFor: function (n) { return n > 1 ? 'Escoja ' + n + ' nombres en su teléfono' : 'Vote por 1 en su teléfono'; },
      tvWelcome: 'Bienvenidos', tvStep1: 'Abra la cámara de su teléfono y escanee el código.', tvStep2: 'Escriba su nombre y los últimos 4 números de su teléfono.',
      tvStep3: 'Escriba el código de sala que ve en la pantalla.', tvNext: 'La votación de este puesto empieza en un momento.', tvSoon: 'La votación empezará pronto.',
      revealDrum: 'Y el resultado es', soundOn: '🔊 Sonido', soundOff: '🔇 Sin sonido',
      positions: 'Puestos', pickPosition: 'Toque un puesto para abrirlo: allí están los nombres y el botón para empezar.',
      backToList: 'Puestos', progress: function (d, n) { return 'Puestos listos: ' + d + ' de ' + n; },
      liveNow: 'Votando ahora', openIt: 'Abrir', stLive: 'En vivo', onBallot: 'Nombres en la boleta',
      resultLeaders: 'Resultado (solo los líderes ven los votos)', nextPosBtn: function (n) { return 'Siguiente: ' + n; },
      revote: function (s) { return 'Volver a votar este puesto (' + s + ' s)'; }, revoteQ: '¿Votar de nuevo?',
      revoteBody: 'Este puesto ya tiene ganador. Si vota de nuevo, cuenta la nueva votación.',
      whyMeeting: 'Primero abra la reunión.', whyRunning: 'Espere: hay otra votación en curso.', whyCands: 'Agregue al menos un nombre.',
      openProps: function (s) { return '✎ Abrir propuestas (' + s + ' s)'; }, propsReceived: 'Propuestas recibidas', propsLive: 'Propuestas abiertas',
      nomsCard: 'Nominaciones desde los teléfonos', nomPeople: function (n) { return n === 1 ? 'persona ha nominado' : 'personas han nominado'; }, nomNoneYet: 'Nadie ha nominado para este puesto todavía.',
      closeNoms: 'Cerrar nominaciones y preguntar', closeNomsQ: '¿Cerrar las nominaciones de este puesto?',
      closeNomsBody: 'Los nombres nominados pasan a «Por confirmar». Pregunte a cada persona si acepta. Después ya no se puede nominar para este puesto.',
      whyNoms: 'Primero cierre las nominaciones de este puesto.', nomTile: function (n) { return n + (n === 1 ? ' nominación' : ' nominaciones'); },
      stProposed: 'Por confirmar', stTaken: function (pos) { return 'Ya elegido(a): ' + pos; },
      incStays: 'Sigue ✓', incLeaves: 'No sigue ✕', reqStay: 'Pidió seguir', reqLeave: 'Pidió que le retiren', srcIncumbent: function (s) { return s; },
      takenAt: function (pos) { return 'Esa persona ya fue elegida como ' + pos + '. Una persona, un puesto.'; }, accept: 'Acepta ✓', decline: 'No acepta ✕', srcProp: function (n) { return 'Propuesto por ' + n; },
      whyPending: function (n) { return 'Falta confirmar ' + n + (n === 1 ? ' nombre propuesto.' : ' nombres propuestos.'); },
      candidates: 'Candidatos', noCands: 'Todavía no hay candidatos para este puesto.',
      addName: 'Agregar un nombre', addNamePh: 'Nombre propuesto en la reunión', add: 'Agregar',
      withdraw: 'Retirar', restore: 'Volver a poner',
      stActive: 'Candidato', stWithdrawn: 'Retirado', stWaiting: 'Registro sin aprobar',
      srcReg: 'Se postuló', srcFloor: 'Propuesto en la reunión',
      startRound: function (s) { return 'Empezar la votación (' + s + ' s)'; },
      startTie: 'Votación de desempate',
      roundOpen: 'Votando ahora', received: 'Votos recibidos', addTime: '+15 s', stopNow: 'Terminar ya',
      counting: 'Contando…', showOnScreen: 'Mostrar ganador a todos', hideOnScreen: 'Ocultar ganador',
      nextPos: 'Elegir el próximo puesto', closePanel: 'Cerrar',
      prevRounds: 'Votaciones anteriores de este puesto',
      // members
      pendingTitle: 'Registros por aprobar', noPending: 'No hay registros por aprobar.',
      search: 'Buscar miembro', searchPh: 'Nombre, teléfono o ID', noMatch: 'Nadie coincide.',
      addMember: 'Agregar miembro', editMember: 'Editar miembro',
      approve: 'Aprobar', deactivate: 'Inactivo', edit: 'Editar', unlock: 'Desbloquear',
      sApproved: 'Aprobado', sPending: 'Pendiente', sInactive: 'Inactivo', sPresent: 'Presente hoy', sLocked: 'Bloqueado',
      fStatus: 'Estado', fNotes: 'Notas', fPhoneStaff: 'Teléfono (o un código de 4 dígitos si no tiene)',
      counts: function (c) { return c.approved + ' aprobados · ' + c.pending + ' pendientes · ' + c.inactive + ' inactivos'; },
      lockedTitle: 'Bloqueados por intentos fallidos', lockedHelp: 'Verifique en persona que es el miembro y desbloquee.',
      issuesTitle: 'Revisar en la hoja de cálculo',
      // results tab
      copy: 'Copiar resultados', copied: 'Resultados copiados.', copyManual: 'Copie el texto:',
      publish: 'Publicar resultados finales a los miembros', unpublish: 'Ocultar resultados finales',
      published: 'Los miembros ven los resultados finales en el enlace de votación.',
      resetTitle: 'Borrar la votación y empezar de nuevo',
      resetBody: 'Borra rondas, votos, asistencia y bloqueos. Los miembros y candidatos se quedan. Escriba BORRAR para confirmar.',
      resetBtn: 'Borrar la votación', resetDone: 'Listo. La votación quedó en cero.',
      regLinkPoster: 'Cartel con código QR para el registro',
      issue: {
        noDigits: 'Fila {row}: {name} no tiene teléfono.', badDigits: 'Fila {row}: {name} no tiene un teléfono válido.',
        oneWordName: 'Fila {row}: {name} necesita nombre y apellido.', noGender: 'Fila {row}: {name} no dice Hombre o Mujer.',
        exampleRow: 'Fila {row}: {name} es un ejemplo. Bórrelo antes de la votación.', duplicate: 'Fila {row}: {name} está repetido.',
        badWho: 'Puestos, fila {row}: "{text}" no es Todos, Hombres, Mujeres ni Jóvenes.', badSeats: 'Puestos, fila {row}: "Vote por hasta" debe ser un número.',
        dupPosition: 'Puestos, fila {row}: {text} está repetido.', noPositions: 'La pestaña Positions no tiene puestos.'
      },
      err: {
        needFullName: 'Escriba su nombre y al menos un apellido.', needFirst: 'Escriba el nombre.', needLast: 'Escriba al menos un apellido.', samePerson: 'Escriba el nombre de su esposo(a), no el suyo.', needGroup: 'Escoja Caballero, Dama o Joven.', checkinDenied: 'Un líder no aprobó la entrada. Hable con uno de los líderes.', checkinGone: 'Vuelva a escribir su nombre para entrar.', badDigits: 'Escriba exactamente 4 dígitos.',
        badPhone: 'Escriba un teléfono de 10 dígitos.', needGender: 'Escoja Hombre o Mujer.',
        notFound: 'No encontramos ese nombre con esos 4 dígitos. Revise cómo lo escribió.',
        ambiguous: 'Hay más de un miembro con ese nombre. Escriba su nombre completo como se registró.',
        locked: 'Por seguridad, su acceso quedó bloqueado tras varios intentos. Hable con un líder.',
        notEligible: 'Su registro no está activo. Hable con la secretaría.',
        pendingApproval: 'Su registro todavía no ha sido aprobado. Hable con la secretaría.',
        incompleteRecord: 'A su registro le falta Hombre o Mujer, o el teléfono. Hable con la secretaría.',
        groupMismatch: 'Ese grupo no coincide con su registro. Escoja el correcto o hable con un líder.',
        removed: 'Un líder quitó su entrada a la votación. Hable con un líder.', meetingOpen: 'Durante la reunión no se pueden cambiar datos. Si necesita ayuda, hable con un líder.',
        badRoomCode: 'Ese no es el código de la sala. Mire la pantalla de la iglesia.',
        alreadyRegistered: 'Ya hay un registro con ese nombre y teléfono. Use "Actualizar mis datos".',
        registrationClosed: 'El registro está cerrado por ahora.',
        notOpen: 'La reunión de votación no está abierta.', sessionExpired: 'Su sesión venció. Entre de nuevo.',
        roundClosed: 'Se acabó el tiempo para este puesto.', notYourList: 'Esta votación no es para su grupo.',
        badBallot: 'Algo no cuadró. Toque su escogido de nuevo.',
        busy: 'Mucha gente a la vez. Espere unos segundos y toque de nuevo.',
        network: 'No hay conexión o el servidor está ocupado. Toque de nuevo.', server: 'Algo salió mal. Toque de nuevo.',
        pinPaused: 'Demasiados intentos. Espere 15 minutos.', pinsNotSet: 'Falta el DIRECTOR_PIN en Script properties.',
        pinsSame: 'Cada código debe ser distinto.', badPin: 'Código incorrecto.', staffExpired: 'Su sesión venció. Entre de nuevo.',
        notAllowed: 'Su código no tiene permiso para esto.', memberNotFound: 'No encontramos a ese miembro. Busque de nuevo.',
        badStatus: 'Estado no válido.', positionNotFound: 'No encontramos ese puesto.', candidateNotFound: 'No encontramos ese candidato.',
        alreadyCandidate: 'Ese nombre ya es candidato.', noCandidates: 'Este puesto no tiene candidatos activos.', needsVote: 'Hay más candidatos que lugares: este puesto se vota.', alreadyElected: 'Esa persona ya fue elegida para otro puesto. Proponga otro nombre.', pendingProposals: 'Primero conteste cada nombre propuesto (Acepta o No acepta).', needName: 'Escriba un nombre.', nominationsOpen: 'Primero cierre las nominaciones de este puesto.', nominationsClosed: 'Las nominaciones de este puesto ya se cerraron.', needStreet: 'Escriba la calle y el número de su casa.', needCity: 'Escriba la ciudad.', badState: 'El estado son 2 letras, por ejemplo FL.', badZip: 'El código postal tiene 5 números.', notIncumbent: 'Ese puesto no aparece a su nombre.', alreadyConfirmed: 'Un líder ya confirmó su respuesta.',
        roundRunning: 'Hay una votación en curso. Espere a que termine.', noTie: 'No hay empate.', confirmWord: 'Escriba BORRAR para confirmar.'
      },
      scan: 'Escanee para votar', scanReg: 'Escanee para registrarse',
      noOpen: '¿No abre? Ábralo en una ventana privada (incógnito).',
      step1: 'Abra la cámara y apunte al código.', step2: 'Escriba su nombre, los 4 dígitos y el código de la sala.', step3: 'Cuando aparezca cada puesto, escoja y envíe.',
      rstep1: 'Abra la cámara y apunte al código.', rstep2: 'Escriba su nombre, teléfono y si es Hombre, Mujer o Joven.', rstep3: 'Marque si desea postularse para algún puesto.',
      print: 'Imprimir', posterHelp: 'Imprima este cartel o proyéctelo.'
    },
    en: {
      other: 'Español', loading: 'Loading…', refresh: 'Refresh', back: 'Back', save: 'Save', cancel: 'Cancel', yes: 'Yes', no: 'No', done: 'Done',
      men: 'Man', women: 'Woman', youth: 'Youth',
      whoAll: 'Everyone votes', whoMen: 'Men only', whoWomen: 'Women only', whoYouth: 'Youth only',
      listMen: 'Men (Caballeros)', listWomen: 'Women (Damas)', listYouth: 'Youth (Jóvenes)',
      voteFor: function (n) { return n === 1 ? 'Vote for 1' : 'Vote for up to ' + n; },
      regTitle: 'Member registration',
      regIntro: 'Register before voting day. If you are already registered, you can update your information.',
      regNew: 'Register for the first time', regUpdate: 'Update my information',
      regClosed: 'Registration is closed for now. Please talk to the church secretary.',
      fName: 'First and last names', fNamePh: 'e.g. Maria Rodriguez Vega',
      fPhone: 'Cell phone', fPhonePh: '(352) 555-1234',
      fPhoneKeep: function (d) { return 'Ends in ' + d + '. Leave blank to keep it.'; },
      fGender: 'I am a', fMan: 'Man', fWoman: 'Woman',
      fYouth: 'I belong to the Youth (Jóvenes)', fYouthHelp: 'Youth vote in the Youth list, not in the Men’s or Women’s lists.',
      fAddress: 'Address', fAddressPh: 'Street, city', fAddressKeep: 'If you gave it before, you can leave it blank.',
      fAddrHelp: 'The church uses it to mail you.', fStreet: 'Street and number', fStreetPh: '123 Main St', fApt: 'Apartment or unit (if any)',
      fCity: 'City', fCityPh: 'Clermont', fState: 'State', fZip: 'ZIP code', fZipPh: '34711',
      fRun: 'Would you like to run for a position? (optional)',
      fRunHelp: 'Check the positions you want to be a candidate for.',
      fRunPick: 'Choose Man or Woman first to see the positions.',
      regSubmit: 'Send my registration', sending: 'Sending…',
      regDoneTitle: 'Thank you! We received your registration.',
      regDoneApproved: 'Your name is on the member list, so you are already approved. You can vote on election day.',
      onList: '✓ On the member list', notOnList: '✗ Not on the list', listAmbiguous: '? Similar to several names', listUsed: 'That name is already registered',
      approveListed: function (n) { return 'Approve everyone on the list (' + n + ')'; }, approvedListed: function (n) { return n + ' approved.'; },
      regDoneBody: 'One of the leaders will review it. If you are still not approved on voting day, a leader will approve you at the door.',
      lookTitle: 'Update my information', lookHelp: 'Type your name and the last 4 digits of your phone as you registered them.',
      fDigits: 'Last 4 digits of your phone', cont: 'Continue', checking: 'Checking…',
      updSubmit: 'Save changes', updDoneTitle: 'Your information was saved.',
      updPending: 'Because you changed your name or your 4 digits, a leader must approve you again.',
      updOk: 'Nothing else to do.',
      closedTitle: 'Voting is not open', closedBody: 'When the leaders open voting at the meeting, this screen will let you in.',
      signTitle: 'Sign in to vote', signHelp: 'Type your name as you registered it. Not registered? Type your name and the last 4 digits of your phone: if you are on the member list you go right in; if not, a leader approves you.',
      fGroup: 'I vote as', fRoom: 'Room code', fRoomHelp: 'The 4 numbers shown on the church screen.',
      enter: 'Sign in',
      hello: function (n) { return 'God bless you, ' + n; },
      regOnly: 'We only need your first name, last name(s) and the last 4 digits of your phone.',
      fFirst: 'First name(s)', fFirstPh: 'e.g. Maria', fLast: 'Last name(s)', fLastPh: 'e.g. Rodriguez Vega',
      fDigitsHelp: 'Use these same 4 digits on voting day.', fDigitsKeep: function (d) { return 'Leave blank to keep using ' + d + '.'; },
      addPartner: 'Also register my husband or wife', addPartnerHelp: 'For a married couple: both are registered together.',
      partnerTitle: 'Your husband or wife', samePhone: 'Uses my same phone (the same 4 digits)', fPartnerDigits: 'Last 4 digits of their phone', partnerErr: 'Husband/wife: ',
      regDoneTwo: 'Registered:', regIsApproved: 'approved', regIsPending: 'a leader will review',
      doorWaitTitle: 'One moment, please', doorWaitBody: 'One of the leaders needs to approve your entry. Keep this page open: it goes in by itself once approved.', doorCancel: 'Cancel',
      addSpouse: '+ My husband or wife votes on this same phone', addSpouseTitle: 'Add your husband or wife',
      addSpouseHelp: 'Type their name and the last 4 digits they registered with (they can be the same as yours).',
      alsoHere: function (n, g) { return 'Also voting on this phone: ' + n + ' · ' + g; }, ballotFor: function (n) { return n + "'s vote"; },
      spouseWaiting: function (n) { return 'Waiting for a leader to approve ' + n + '…'; },
      doorTitle: function (n) { return n === 1 ? '1 person is waiting at the door' : n + ' people are waiting at the door'; },
      doorWhy: { pending: 'Registered, not approved', nomatch: 'Not on the member list', ambiguous: 'Looks like several names on the list', used: 'That list name is already registered', nolist: 'No member list' },
      doorSame: 'Same 4 digits as:', doorYes: 'Let in', doorNo: 'No', doorNoQ: 'Not let this person in?', doorNoBody: 'Their phone will tell them to talk to a leader.', doorLetIn: 'Done: they can vote now.',
      wPartial: 'Partial: on the list, not registered', wDoor: 'Approved at the door', partialCount: function (n) { return n + ' partial'; },
      waitTitle: 'Waiting for the next position…', waitBody: 'Keep this screen open. When a vote starts it will appear here on its own.',
      signOutVoter: 'Sign out', signOutQ: 'Sign out?', signOutBody: 'You will need to sign in again to keep voting.',
      notYours: function (who) { return 'This vote is only for ' + who + '. Wait for the next position.'; },
      notYoursProp: function (who) { return 'Proposals for this position are only for ' + who + '.'; },
      propTitle: 'Propose a name', propHelp: 'Type the full name of the person you propose for this position.',
      propPh: 'E.g.: Bro. Juan Pérez', propBtn: 'Propose', propChange: 'Change my proposal',
      propSent: '✓ Thank you! Your proposal was received.', propFix: 'You can change it until time runs out.',
      propClosedTitle: 'Candidates for this position', propClosedBody: 'The leaders are confirming the proposed names.', propNone: 'The leaders are confirming the names…',
      propOpen: 'Proposals open', propOnScreen: 'Type a name on your phone',
      nomTitle: 'Your nominations', nomHelp: 'For each position you may nominate one person, or nobody. It is optional. Once you send a nomination, it cannot be changed.',
      nomSent: '✓ Sent', nomConfirmQ: function (n) { return 'Nominate ' + n + '?'; }, nomConfirmBody: function (p) { return 'For: ' + p + '. Once sent, it cannot be changed.'; }, nomConfirmYes: 'Yes, send',
      nomsSkip: function (n) { return n + (n === 1 ? ' person' : ' people') + ' nominated for this position. If you start the vote without closing nominations, they will not be used.'; },
      nomNobody: 'Nobody / Not sure', nomChoose: 'Choose', nomChange: 'Change', nomDone: 'Done', nomSaved: '✓ Saved',
      nomSaveFail: 'Could not save. Please try again.', nomSearch: 'Search a name…', nomNoMatch: 'No name matches.',
      nomFor: 'Nominate for', nomMineBtn: 'Nominate or see my nominations', nomCount: function (a, b) { return 'My nominations: ' + a + ' of ' + b; },
      nomNoneOpen: 'There are no open nominations for you now.', projNoms: 'After signing in, choose your nominations on your phone',
      incTitle: 'Your current position', incAsk: 'You hold this position now. Would you like to be considered again in this election?',
      incStay: 'Yes, I want to stay', incLeave: 'No, please take me off', incChange: 'Change my answer',
      incAnsStay: '✓ You asked to stay. A leader will confirm it.', incAnsLeave: '✓ You asked to be taken off. A leader will confirm it.',
      incConfStay: 'Confirmed: you stay on the ballot.', incConfLeave: 'Confirmed: you will not run for this position.',
      sendVote: 'Send my vote', voteSent: '✓ Thank you for voting! Your vote was received.',
      voteFix: 'Wrong name? Tap another name, then "Change my vote" before time runs out.',
      voteNotChanged: 'Your earlier vote still counts. Tap "Change my vote" to save the change.',
      changeVote: 'Change my vote', pickFirst: 'Tap a name first.',
      maxReached: function (n) { return 'You already chose ' + n + '. Tap a chosen name to remove it.'; },
      timeUp: 'Time is up', timeUpBody: 'Wait for the next position.',
      seconds: 'seconds',
      closedRound: function (p) { return 'Voting closed: ' + p; },
      meetingOver: 'The voting meeting has ended. Thank you for taking part!',
      resultsTitle: 'Results', voters: function (n) { return n + ' voter' + (n === 1 ? '' : 's'); },
      votes: function (n) { return n + ' vote' + (n === 1 ? '' : 's'); },
      elected: 'Elected', tie: 'Tie', pending: 'Not voted yet', tieNeeds: 'Tie: needs a tie-break', noVotes: 'No one voted',
      winWord: function () { return 'Elected'; },
      winTie: 'Tie', winTieBody: 'There will be a new vote between:', winEmpty: 'No one voted for this position.',
      winNext: 'Wait for the next position.', winNote: 'Members and the church screen only see the winner’s name, never the votes.',
      staffLink: 'Leaders', staffTitle: 'Leaders’ table', pinLabel: 'Your personal code', signOut: 'Sign out',
      staffOutQ: 'Leave the leaders’ table?', staffOutBody: 'Voting keeps going on the phones. To come back you will type your code again.',
      roleDirector: 'Director', rolePastor: 'Pastor', roleSecretary: 'Secretary', roleTreasurer: 'Treasurer',
      tLive: 'Meeting', tMembers: 'Members', tResults: 'Results',
      openMeeting: 'Open the voting meeting', openMeetingQ: 'Open the voting meeting?',
      openMeetingBody: 'A new room code is created. Show it on the screen so the people present can sign in.',
      waitMeeting: 'The Pastor or the Director opens the voting meeting.',
      newCode: 'New code', newCodeQ: 'Change the room code?', newCodeBody: 'People already inside stay inside. Anyone signing in now needs the new code.',
      presentOpen: 'See who signed in', presentClose: 'Hide the list', presentNone: 'Nobody has signed in yet.',
      signedTimes: function (n) { return 'Signed in ' + n + ' times'; }, kick: 'Remove', kickQ: function (n) { return 'Remove ' + n + '?'; },
      kickBody: 'Their phone leaves the voting and cannot sign in again until a leader allows it.', kickedTitle: 'Removed', allow: 'Allow again',
      actaBtn: 'Print the election minutes', actaTitle: 'Election minutes', actaOpened: 'Opened', actaClosed: 'Closed', actaStillOpen: 'Meeting still open',
      actaPresent: 'Present', actaVoters: function (n) { return 'Voters: ' + n; }, actaRounds: function (n) { return n + ' votes; the last one counts'; },
      actaTie: 'Tie-break', actaManual: function (w) { return 'Recorded by hand by ' + w; }, actaDeclared: function (w) { return 'Only candidate, motion seconded. Declared elected by the ' + w; }, actaNotVoted: 'Not voted', actaCand: 'Candidate', actaVotesH: 'Votes',
      actaSign: 'Signature', actaGenerated: 'Generated', actaElected: 'Elected',
      manualTitle: 'Record a result by hand', manualHelp: 'Only if the internet fails and you voted by hand. Mark who won.', manualSave: 'Save result',
      manualQ: 'Save this result?', manualBody: function (n) { return n + ' will be recorded as the winner of this position.'; }, manualPick: 'Mark at least one name.',
      manualBy: function (w) { return 'Recorded by hand by ' + w + '.'; }, declaredBy: function (w) { return 'Only candidate. Declared elected by the ' + w + ' after the motion was seconded.'; },
      declareBtn: function (n) { return n > 1 ? 'Declare elected (no vote)' : 'Declare elected (no vote)'; }, declareQ: function (names) { return 'Declare ' + names + ' elected?'; },
      declareBody: 'Do this after a member seconds the motion. There is no vote for this position.', declareYes: 'Yes, declare', declareHint: 'Only one candidate: after the motion is seconded, the Pastor declares them elected without a vote.',
      unfilledSeat: function (n) { return n === 1 ? '1 seat not filled' : n + ' seats not filled'; }, actaUnfilled: function (n) { return 'Positions not filled: ' + n + '. They must be filled later.'; }, tileCands: function (n) { return n === 1 ? '1 candidate' : n + ' candidates'; }, tileNoCands: 'No candidates yet', tileWaiting: 'awaiting approval',
      closeMeeting: 'Close the meeting', closeMeetingQ: 'Close the voting meeting?',
      closeMeetingBody: 'No one else can sign in or vote. The attendance list is saved.',
      roomCode: 'Room code', present: 'Present',
      projector: 'Projector mode', exitProjector: 'Leave projector mode',
      tvProgress: function (i, n) { return 'Position ' + i + ' of ' + n; }, tvSeconds: 'seconds', tvCounting: 'Time! Counting the votes…',
      tvVoteFor: function (n) { return n > 1 ? 'Choose ' + n + ' names on your phone' : 'Vote for 1 on your phone'; },
      tvWelcome: 'Welcome', tvStep1: 'Open your phone camera and scan the code.', tvStep2: 'Type your name and the last 4 digits of your phone.',
      tvStep3: 'Type the room code you see on the screen.', tvNext: 'Voting for this position starts in a moment.', tvSoon: 'Voting will start soon.',
      revealDrum: 'And the result is', soundOn: '🔊 Sound', soundOff: '🔇 Muted',
      positions: 'Positions', pickPosition: 'Tap a position to open it: the names and the start button are there.',
      backToList: 'Positions', progress: function (d, n) { return 'Positions done: ' + d + ' of ' + n; },
      liveNow: 'Voting now', openIt: 'Open', stLive: 'Live', onBallot: 'Names on the ballot',
      resultLeaders: 'Result (only leaders see the votes)', nextPosBtn: function (n) { return 'Next: ' + n; },
      revote: function (s) { return 'Vote this position again (' + s + ' s)'; }, revoteQ: 'Vote again?',
      revoteBody: 'This position already has a winner. If you vote again, the new vote counts.',
      whyMeeting: 'Open the meeting first.', whyRunning: 'Wait: another vote is running.', whyCands: 'Add at least one name.',
      openProps: function (s) { return '✎ Open proposals (' + s + ' s)'; }, propsReceived: 'Proposals received', propsLive: 'Proposals open',
      nomsCard: 'Nominations from phones', nomPeople: function (n) { return n === 1 ? 'person has nominated' : 'people have nominated'; }, nomNoneYet: 'Nobody has nominated for this position yet.',
      closeNoms: 'Close nominations and ask', closeNomsQ: 'Close nominations for this position?',
      closeNomsBody: 'Nominated names move to “To confirm”. Ask each person if they accept. After this, nobody can nominate for this position.',
      whyNoms: 'First close nominations for this position.', nomTile: function (n) { return n + (n === 1 ? ' nomination' : ' nominations'); },
      stProposed: 'To confirm', stTaken: function (pos) { return 'Already elected: ' + pos; },
      incStays: 'Stays ✓', incLeaves: 'Steps down ✕', reqStay: 'Asked to stay', reqLeave: 'Asked to be taken off', srcIncumbent: function (s) { return s.replace(/^Actual/i, 'Current'); },
      takenAt: function (pos) { return 'That person was already elected as ' + pos + '. One person, one position.'; }, accept: 'Accepts ✓', decline: 'Declines ✕', srcProp: function (n) { return 'Proposed by ' + n; },
      whyPending: function (n) { return n + (n === 1 ? ' proposed name still needs' : ' proposed names still need') + ' an answer.'; },
      candidates: 'Candidates', noCands: 'No candidates for this position yet.',
      addName: 'Add a name', addNamePh: 'Name proposed at the meeting', add: 'Add',
      withdraw: 'Withdraw', restore: 'Put back',
      stActive: 'Candidate', stWithdrawn: 'Withdrawn', stWaiting: 'Registration not approved',
      srcReg: 'Ran on registration', srcFloor: 'Proposed at the meeting',
      startRound: function (s) { return 'Start the vote (' + s + ' s)'; },
      startTie: 'Tie-break vote',
      roundOpen: 'Voting now', received: 'Votes received', addTime: '+15 s', stopNow: 'End now',
      counting: 'Counting…', showOnScreen: 'Show winner to everyone', hideOnScreen: 'Hide winner',
      nextPos: 'Choose the next position', closePanel: 'Close',
      prevRounds: 'Earlier votes for this position',
      pendingTitle: 'Registrations to approve', noPending: 'No registrations waiting.',
      search: 'Find a member', searchPh: 'Name, phone or ID', noMatch: 'No one matches.',
      addMember: 'Add member', editMember: 'Edit member',
      approve: 'Approve', deactivate: 'Inactive', edit: 'Edit', unlock: 'Unlock',
      sApproved: 'Approved', sPending: 'Pending', sInactive: 'Inactive', sPresent: 'Present today', sLocked: 'Locked',
      fStatus: 'Status', fNotes: 'Notes', fPhoneStaff: 'Phone (or a 4-digit code if they have none)',
      counts: function (c) { return c.approved + ' approved · ' + c.pending + ' pending · ' + c.inactive + ' inactive'; },
      lockedTitle: 'Locked after wrong tries', lockedHelp: 'Confirm in person that it’s the member, then unlock.',
      issuesTitle: 'Check in the spreadsheet',
      copy: 'Copy results', copied: 'Results copied.', copyManual: 'Copy this text:',
      publish: 'Publish final results to members', unpublish: 'Hide final results',
      published: 'Members can see the final results on the voting link.',
      resetTitle: 'Erase the voting and start over',
      resetBody: 'Erases rounds, votes, attendance and lockouts. Members and candidates stay. Type RESET to confirm.',
      resetBtn: 'Erase the voting', resetDone: 'Done. The voting is back to zero.',
      regLinkPoster: 'QR code poster for registration',
      issue: {
        noDigits: 'Row {row}: {name} has no phone.', badDigits: 'Row {row}: {name} has an invalid phone.',
        oneWordName: 'Row {row}: {name} needs a first and last name.', noGender: 'Row {row}: {name} is missing Hombre/Mujer.',
        exampleRow: 'Row {row}: {name} is an example. Delete it before voting.', duplicate: 'Row {row}: {name} is listed twice.',
        badWho: 'Positions, row {row}: "{text}" is not Todos, Hombres, Mujeres or Jóvenes.', badSeats: 'Positions, row {row}: "Vote for up to" must be a number.',
        dupPosition: 'Positions, row {row}: {text} is listed twice.', noPositions: 'The Positions tab is empty.'
      },
      err: {
        needFullName: 'Type your first name and at least one last name.', needFirst: 'Type the first name.', needLast: 'Type at least one last name.', samePerson: 'Type your husband or wife’s name, not yours.', needGroup: 'Choose Gentleman, Lady or Youth.', checkinDenied: 'A leader did not approve the entry. Please talk to a leader.', checkinGone: 'Type your name again to go in.', badDigits: 'Type exactly 4 digits.',
        badPhone: 'Type a 10-digit phone number.', needGender: 'Choose Man or Woman.',
        notFound: 'We couldn’t find that name with those 4 digits. Check your spelling.',
        ambiguous: 'More than one member has that name. Type your full name as you registered it.',
        locked: 'For security, your sign-in is locked after several tries. Please see a leader.',
        notEligible: 'Your registration isn’t active. Please talk to the secretary.',
        pendingApproval: 'Your registration hasn’t been approved yet. Please talk to the secretary.',
        incompleteRecord: 'Your record is missing Hombre/Mujer or a phone. Please talk to the secretary.',
        groupMismatch: 'That group doesn’t match your registration. Choose the right one or see a leader.',
        removed: 'A leader removed your sign-in. Please see a leader.', meetingOpen: 'Details can’t be changed during the meeting. If you need help, see a leader.',
        badRoomCode: 'That isn’t the room code. Look at the church screen.',
        alreadyRegistered: 'Someone is already registered with that name and phone. Use “Update my information”.',
        registrationClosed: 'Registration is closed for now.',
        notOpen: 'The voting meeting isn’t open.', sessionExpired: 'Your session expired. Please sign in again.',
        roundClosed: 'Time is up for this position.', notYourList: 'This vote isn’t for your group.',
        badBallot: 'Something didn’t match. Tap your choice again.',
        busy: 'Lots of people at once. Wait a few seconds and tap again.',
        network: 'No connection, or the server is busy. Tap again.', server: 'Something went wrong. Tap again.',
        pinPaused: 'Too many tries. Wait 15 minutes.', pinsNotSet: 'DIRECTOR_PIN is missing from Script properties.',
        pinsSame: 'Each code must be different.', badPin: 'Wrong code.', staffExpired: 'Your session expired. Sign in again.',
        notAllowed: 'Your code doesn’t allow this.', memberNotFound: 'We couldn’t find that member. Search again.',
        badStatus: 'Invalid status.', positionNotFound: 'We couldn’t find that position.', candidateNotFound: 'We couldn’t find that candidate.',
        alreadyCandidate: 'That name is already a candidate.', noCandidates: 'This position has no active candidates.', needsVote: 'There are more candidates than seats: this position needs a vote.', alreadyElected: 'That person was already elected to another position. Propose another name.', pendingProposals: 'First answer every proposed name (Accepts or Declines).', needName: 'Type a name.', nominationsOpen: 'First close nominations for this position.', nominationsClosed: 'Nominations for this position are already closed.', needStreet: 'Type your street and house number.', needCity: 'Type the city.', badState: 'The state is 2 letters, for example FL.', badZip: 'The ZIP code has 5 digits.', notIncumbent: 'That position is not under your name.', alreadyConfirmed: 'A leader already confirmed your answer.',
        roundRunning: 'A vote is running. Wait for it to finish.', noTie: 'There is no tie.', confirmWord: 'Type RESET to confirm.'
      },
      scan: 'Scan to vote', scanReg: 'Scan to register',
      noOpen: 'Won’t open? Open it in a private (incognito) window.',
      step1: 'Open your camera and point it at the code.', step2: 'Type your name, the 4 digits and the room code.', step3: 'When each position appears, choose and send.',
      rstep1: 'Open your camera and point it at the code.', rstep2: 'Type your name, phone, and whether you are a man, woman or youth.', rstep3: 'Check if you want to run for a position.',
      print: 'Print', posterHelp: 'Print this poster or show it on screen.'
    }
  };

  /* ================================================================ */
  /* State and helpers                                                */
  /* ================================================================ */
  var PFX = window.BOOT && window.BOOT.practice ? 'practica.' : '';   // practice mode keeps its own sessions
  var store = {
    get: function (k, s) { try { return (s ? sessionStorage : localStorage).getItem(PFX + k); } catch (e) { return null; } },
    set: function (k, v, s) { try { (s ? sessionStorage : localStorage).setItem(PFX + k, v); } catch (e) {} },
    del: function (k, s) { try { (s ? sessionStorage : localStorage).removeItem(PFX + k); } catch (e) {} }
  };
  var BOOT = window.BOOT || {};
  function blankForm() { return { first: '', last: '', digits: '', partner: false, pfirst: '', plast: '', pdigits: '', psame: false }; }
  var cfg = BOOT.config || {};
  var LOGO = '__LOGO__';
  var S = {
    lang: store.get('cv.lang') || cfg.default_language || 'es',
    screen: 'loading', sig: '',
    reg: { positions: [], form: blankForm(), token: null, member: null, result: null },
    voter: null, live: null, offset: 0, summary: null,
    sign: { name: '', digits: '', group: '', room: '' }, sign2: { name: '', digits: '', group: '' }, door: null,
    staff: { token: store.get('cv.staff', true), role: store.get('cv.role', true), who: store.get('cv.who', true), can: JSON.parse(store.get('cv.can', true) || '[]'),
      tab: 'live', ov: null, data: null, pos: null, cands: null, found: null, pending: null, query: '', editing: null, projector: false }
  };
  try { S.voter = JSON.parse(store.get('cv.voter', true) || 'null'); } catch (e) { S.voter = null; }
  try { S.door = JSON.parse(store.get('cv.door', true) || 'null'); } catch (e) { S.door = null; }
  if (S.lang !== 'en' && S.lang !== 'es') S.lang = 'es';
  var timers = {};
  function t() { return T[S.lang]; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function errText(code) { return t().err[code] || t().err.server; }
  function fill(tpl, o) { return String(tpl).replace(/\{(\w+)\}/g, function (_, k) { return o[k] == null ? '' : esc(o[k]); }); }
  function stopTimers() { Object.keys(timers).forEach(function (k) { clearInterval(timers[k]); clearTimeout(timers[k]); delete timers[k]; }); }
  function posName(p) { return S.lang === 'en' ? p.en : p.es; }
  function listLabel(p) { return p.lista; }
  function whoLabel(w) { return { all: t().whoAll, men: t().whoMen, women: t().whoWomen, youth: t().whoYouth }[w] || ''; }
  function whoList(w) { return { men: t().listMen, women: t().listWomen, youth: t().listYouth }[w] || ''; }
  function groupLabel(g) { return t()[g] || ''; }
  function groupOf(gender, youth) { return youth ? 'youth' : gender; }
  function allowed(p, group) { return p.who === 'all' || p.who === group; }
  function can(what) { return (S.staff.can || []).indexOf(what) >= 0; }
  function serverNow() { return Date.now() + S.offset; }
  // Links and QR codes. In practice mode they stay in practice mode, so a scan never reaches the real election.
  function siteUrl(q) {
    var base = BOOT.url || '';
    if (!(window.BOOT && window.BOOT.practice)) return base + (q || '');
    return base + '?practica' + (q ? '&' + String(q).replace(/^\?/, '') : '');
  }

  // Inside Google (script.google.com) the page uses google.script.run. On GitHub Pages it calls the
  // same functions through the script's doPost, without Google sign-in cookies (credentials: 'omit'),
  // so it also works on phones and computers signed into several Google accounts.
  var VIA_API = !(window.google && google.script && google.script.run) && !!BOOT.api;
  function apiCall(fn, args) {
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 25000) : null;
    return fetch(BOOT.api, {
      method: 'POST', credentials: 'omit', cache: 'no-store', redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },   // a "simple" request: no CORS preflight
      body: JSON.stringify({ fn: fn, args: args }), signal: ctl ? ctl.signal : undefined
    }).then(function (r) { return r.ok ? r.json() : { ok: false, code: 'network' }; })
      .then(function (res) { return res || { ok: false, code: 'server' }; })
      .catch(function () { return { ok: false, code: 'network' }; })
      .then(function (res) { if (timer) clearTimeout(timer); return res; });
  }
  function call(fn) {
    var args = Array.prototype.slice.call(arguments, 1);
    if (PRACTICE) return practiceRun('api', fn, args);
    if (VIA_API) return apiCall(fn, args);
    return new Promise(function (resolve) {
      try {
        var r = google.script.run
          .withSuccessHandler(function (res) { resolve(res || { ok: false, code: 'server' }); })
          .withFailureHandler(function (err) { resolve({ ok: false, code: 'network', detail: String((err && err.message) || err) }); });
        r[fn].apply(r, args);
      } catch (e) { resolve({ ok: false, code: 'network' }); }
    });
  }
  function setMsg(text, kind, id) {
    var m = $(id || 'msg');
    if (!m) return;
    m.className = 'msg ' + (kind || 'bad');
    m.textContent = text || '';
  }
  function busyBtn(id, label) { var b = $(id); if (b) { b.disabled = !!label; if (label) { b.setAttribute('data-label', b.textContent); b.textContent = label; } else if (b.getAttribute('data-label')) b.textContent = b.getAttribute('data-label'); } }
  function qrSvg(url) {
    var q = qrcode(0, 'M'); q.addData(url || ''); q.make();
    return q.createSvgTag({ cellSize: 10, margin: 30, scalable: true, title: 'QR' });
  }

  /* ================================================================ */
  /* Rendering                                                        */
  /* ================================================================ */
  function header() {
    if (!$('logo').getAttribute('src')) $('logo').src = LOGO;
    $('church').textContent = cfg.church_name || '';
    var reg = BOOT.page === 'register' || BOOT.page === 'qrRegister';
    $('title').textContent = reg ? t().regTitle : (S.lang === 'en' ? cfg.title_en : cfg.title_es) || '';
    $('langBtn').textContent = t().other;
    document.querySelector('.top').style.display = (BOOT.page === 'qr' || BOOT.page === 'qrRegister' || S.staff.projector) ? 'none' : '';
    document.body.classList.toggle('projector', !!S.staff.projector);
    document.documentElement.lang = S.lang;
  }
  function go(screen) { stopTimers(); S.screen = screen; S.sig = ''; render(); window.scrollTo(0, 0); }
  function render() {
    header();
    $('view').innerHTML = (SCREENS[S.screen] || SCREENS.loading)();
    if (AFTER[S.screen]) AFTER[S.screen]();
  }
  function spinner() { return '<div class="spinner" aria-label="' + esc(t().loading) + '"></div>'; }
  function seg(name, options, value) {
    return '<div class="seg' + (options.length === 2 ? ' two' : '') + '" role="group">' + options.map(function (o) {
      return '<button type="button" data-seg="' + name + '" data-val="' + esc(o[0]) + '" aria-pressed="' + (value === o[0]) + '">' + esc(o[1]) + '</button>';
    }).join('') + '</div>';
  }
  function field(id, label, input, help) {
    return '<div class="field"><label for="' + id + '">' + esc(label) + '</label>' + input + (help ? '<p class="hint" style="margin-top:6px">' + esc(help) + '</p>' : '') + '</div>';
  }
  function textInput(id, value, ph, type, extra) {
    return '<input type="' + (type || 'text') + '" id="' + id + '" value="' + esc(value || '') + '" placeholder="' + esc(ph || '') + '" autocomplete="off"' + (extra || '') + '>';
  }

  var SCREENS = {
    loading: spinner,
    error: function () { return '<div class="card center"><p>' + esc(t().err.network) + '</p><button class="btn primary" data-action="reload">' + esc(t().refresh) + '</button></div>'; },

    /* ---------------- registration ---------------- */
    regHome: function () {
      if (!cfg.registration_open) return '<div class="card center"><p>' + esc(t().regClosed) + '</p></div>';
      return '<div class="card"><p>' + esc(t().regIntro) + '</p>' +
        '<button class="btn primary" data-action="regNew">' + esc(t().regNew) + '</button>' +
        '<button class="btn secondary" data-action="regLookup">' + esc(t().regUpdate) + '</button></div>';
    },
    regForm: function () { return regFormHtml(false); },
    regLookup: function () {
      return '<div class="card"><h2>' + esc(t().lookTitle) + '</h2><p class="muted small">' + esc(t().lookHelp) + '</p>' +
        '<div id="msg" class="msg bad" role="alert"></div><form id="lookForm" novalidate>' +
        field('nm', t().fName, textInput('nm', S.sign.name, t().fNamePh, 'text', ' autocapitalize="words"')) +
        field('dg', t().fDigits, textInput('dg', S.sign.digits, '', 'tel', ' inputmode="numeric" class="digits"')) +
        '<button class="btn primary" id="lookBtn" type="submit">' + esc(t().cont) + '</button></form>' +
        '<button class="btn linkbtn" data-action="regHome">' + esc(t().back) + '</button></div>';
    },
    regUpdate: function () { return regFormHtml(true); },
    regDone: function () {
      var r = S.reg.result || {};
      var title = r.update ? t().updDoneTitle : t().regDoneTitle;
      var body = r.update ? (r.needsApproval ? t().updPending : t().updOk) : (r.approved ? t().regDoneApproved : t().regDoneBody);
      var two = !r.update && r.people && r.people.length > 1 ? '<p><b>' + esc(t().regDoneTwo) + '</b></p><ul class="regpeople">' + r.people.map(function (x) {
        return '<li>' + esc(x.name) + ': ' + esc(x.approved ? t().regIsApproved : t().regIsPending) + '</li>'; }).join('') + '</ul>' : '';
      return '<div class="card center"><div class="big-check" aria-hidden="true">✓</div><h2>' + esc(title) + '</h2>' + two + (two ? '' : '<p class="muted">' + esc(body) + '</p>') +
        '<button class="btn secondary" data-action="regHome">' + esc(t().done) + '</button></div>';
    },

    /* ---------------- voting ---------------- */
    closed: function () {
      var h = '<div class="card center"><h2>' + esc(t().closedTitle) + '</h2><p class="muted">' + esc(t().closedBody) + '</p>' +
        '<button class="btn secondary" data-action="reload">' + esc(t().refresh) + '</button></div>';
      if (S.summary) h += '<div class="card">' + summaryHtml(S.summary) + '</div>';
      return h + staffLinkHtml();
    },
    signin: function () {
      return '<div class="card"><h2>' + esc(t().signTitle) + '</h2><p class="muted small">' + esc(t().signHelp) + '</p>' +
        '<div id="msg" class="msg bad" role="alert"></div><form id="signForm" novalidate>' +
        field('nm', t().fName, textInput('nm', S.sign.name, t().fNamePh, 'text', ' autocapitalize="words" spellcheck="false"')) +
        field('dg', t().fDigits, textInput('dg', S.sign.digits, '', 'tel', ' inputmode="numeric" class="digits"')) +
        '<div class="field"><label>' + esc(t().fGroup) + '</label>' + seg('group', [['men', t().men], ['women', t().women], ['youth', t().youth]], S.sign.group) + '</div>' +
        field('rc', t().fRoom, textInput('rc', S.sign.room, '', 'tel', ' inputmode="numeric" class="digits"'), t().fRoomHelp) +
        '<button class="btn primary" id="signBtn" type="submit">' + esc(t().enter) + '</button></form></div>' + staffLinkHtml();
    },
    door: function () {
      var d = S.door || {};
      return '<div class="card center"><div class="spinner" style="margin:6px auto 14px"></div><h2>' + esc(t().doorWaitTitle) + '</h2>' +
        '<p><b>' + esc(d.name || '') + '</b></p><p class="muted">' + esc(t().doorWaitBody) + '</p>' +
        '<button class="btn linkbtn" data-action="doorCancel">' + esc(t().doorCancel) + '</button></div>';
    },
    addSpouse: function () {
      var s2 = S.sign2;
      return whoHtml() + '<div class="card"><h2>' + esc(t().addSpouseTitle) + '</h2><p class="muted small">' + esc(t().addSpouseHelp) + '</p>' +
        '<div id="msg" class="msg bad" role="alert"></div><form id="spouseForm" novalidate>' +
        field('xn', t().fName, textInput('xn', s2.name, t().fNamePh, 'text', ' autocapitalize="words" spellcheck="false"')) +
        field('xd', t().fDigits, textInput('xd', s2.digits, '', 'tel', ' inputmode="numeric" class="digits"')) +
        '<div class="field"><label>' + esc(t().fGroup) + '</label>' + seg('xgroup', [['men', t().men], ['women', t().women], ['youth', t().youth]], s2.group) + '</div>' +
        '<button class="btn primary" id="spouseBtn" type="submit">' + esc(t().enter) + '</button></form>' +
        '<button class="btn linkbtn" data-action="spouseBack">' + esc(t().back) + '</button></div>';
    },
    wait: function () {
      var V = S.voter, live = S.live || {}, r = live.round;
      var h = whoHtml();
      if (live.open === false) return h + '<div class="card center"><h2>' + esc(t().meetingOver) + '</h2></div>';
      if (V.extraWait) h += '<div class="card center small"><div class="spinner" style="margin:4px auto 8px;width:22px;height:22px"></div>' + esc(t().spouseWaiting(V.extraWait.name)) + '</div>';
      if (r && r.status === 'open' && !votersFor(r).length) {
        h += '<div class="card center"><span class="listbadge">' + esc(listLabel(r)) + '</span><h2>' + esc(posName(r)) + '</h2>' +
          countdownHtml() + '<p class="muted">' + esc(r.kind === 'nominate' ? t().notYoursProp(whoList(r.who)) : t().notYours(whoList(r.who))) + '</p></div>';
      } else if (r && r.status === 'open') {
        h += '<div class="card center"><h2>' + esc(t().timeUp) + '</h2><p class="muted">' + esc(t().timeUpBody) + '</p></div>';
      } else if (r && r.status === 'closed' && r.kind === 'nominate') {
        h += nomineesHtml(live.nominees || [], false);
      } else if (r && r.status === 'closed' && live.show && live.show.id === r.id) {
        h += winnerHtml(live.show, false) + '<p class="muted center">' + esc(t().winNext) + '</p>';
      } else {
        h += '<div class="card center"><div class="spinner" style="margin:6px auto 14px"></div><h2>' + esc(t().waitTitle) + '</h2><p class="muted">' + esc(t().waitBody) + '</p></div>';
        if (r && r.status === 'closed') h += '<p class="muted center small">' + esc(t().closedRound(listLabel(r) + ' · ' + posName(r))) + '</p>';
      }
      h += incumbentCardHtml();   // their current position: the question, their answer, or the leader's confirmation
      var nomList = openNoms();
      if (nomList.length) {
        var chosen = nomList.filter(function (p) { return S.nom.mine[p.key]; }).length;
        h += '<div class="card center"><p><b>' + esc(t().nomCount(chosen, nomList.length)) + '</b></p><button class="btn secondary" data-action="noms">' + esc(t().nomMineBtn) + '</button></div>';
      }
      if (!V.extra && !V.extraWait) h += '<div class="center"><button class="btn secondary" data-action="addSpouse">' + esc(t().addSpouse) + '</button></div>';
      return h + '<div class="center"><button class="btn linkbtn" data-action="voterOut">' + esc(t().signOutVoter) + '</button></div>';
    },
    noms: function () {
      var V = S.voter, list = openNoms(), mine = (S.nom && S.nom.mine) || {};
      var h = whoHtml() +
        incumbentCardHtml() + '<div class="card"><h2>' + esc(t().nomTitle) + '</h2><p class="hint">' + esc(t().nomHelp) + '</p><div id="nomMsg" class="msg" role="status"></div>';
      if (!list.length) h += '<p class="muted">' + esc(t().nomNoneOpen) + '</p>';
      list.forEach(function (p) {
        var pick = mine[p.key], locked = !!(S.nom.sent || {})[p.key];
        h += '<button class="nomrow' + (locked ? ' locked' : '') + '" data-action="nomPick" data-key="' + esc(p.key) + '"' + (locked ? ' disabled' : '') + '><span class="nomrow-body"><span class="listbadge">' + esc(p.lista) + '</span>' +
          '<span class="nomrow-pos">' + esc(posName(p)) + '</span><span class="nomrow-pick' + (pick ? ' has' : '') + '">' + esc(pick || t().nomNobody) + '</span></span>' +
          '<span class="nomrow-btn">' + esc(locked ? t().nomSent : t().nomChoose + ' ›') + '</span></button>';
      });
      return h + '<button class="btn primary big" data-action="nomDone" style="margin-top:14px">' + esc(t().nomDone) + '</button></div>';
    },
    pick: function () {
      var p = nomPosition(S.nomPick) || {}, mine = (S.nom && S.nom.mine) || {};
      return '<button class="backbtn" data-action="nomBack">‹ ' + esc(t().nomTitle) + '</button>' +
        '<div class="card"><span class="listbadge">' + esc(p.lista || '') + '</span><h2>' + esc(t().nomFor) + ' ' + esc(posName(p)) + '</h2>' +
        '<input type="search" id="nomSearch" autocomplete="off" placeholder="' + esc(t().nomSearch) + '">' +
        '<button class="nomopt none' + (!mine[p.key] ? ' on' : '') + '" data-action="nomSet" data-i="-1">' + esc(t().nomNobody) + '</button>' +
        '<div id="nomList">' + nomListHtml('') + '</div></div>';
    },
    nominate: function () {
      var V = S.voter, r = S.live.round, sent = (V.noms || {})[r.id];
      return whoHtml() +
        '<div class="card pos"><span class="listbadge">' + esc(listLabel(r)) + '</span><h2>' + esc(posName(r)) + '</h2>' +
        countdownHtml() + '<h3 style="margin-top:10px">' + esc(t().propTitle) + '</h3><p class="hint">' + esc(t().propHelp) + '</p>' +
        '<form id="propForm" novalidate>' + textInput('propName', sent || '', t().propPh, 'text', ' autocapitalize="words" maxlength="60"') +
        '<div id="msg" class="msg bad" role="alert"></div>' +
        '<button class="btn primary" id="propBtn" type="submit" style="margin-top:10px">' + esc(sent ? t().propChange : t().propBtn) + '</button></form>' +
        (sent ? '<div class="sent"><div class="sent-big">' + esc(t().propSent) + '</div><div class="sent-small">' + esc(t().propFix) + '</div></div>' : '') + '</div>';
    },
    round: function () {
      var V = S.voter, r = S.live.round, list = votersFor(r), named = !!V.extra;
      var h = whoHtml() + '<div class="card pos"><span class="listbadge">' + esc(listLabel(r)) + '</span><h2>' + esc(posName(r)) + '</h2>' +
        countdownHtml() + '<p class="hint">' + esc(t().voteFor(r.seats)) + '</p>';
      list.forEach(function (x) { h += ballotHtml(r, x.v, x.i, named); });
      return h + '</div>';
    },

    /* ---------------- staff ---------------- */
    staffPin: function () {
      return '<div class="card"><h2>' + esc(t().staffTitle) + '</h2><div id="msg" class="msg bad" role="alert"></div>' +
        '<form id="pinForm" novalidate>' + field('pin', t().pinLabel, '<input type="password" id="pin" inputmode="numeric" autocomplete="off">') +
        '<button class="btn primary" type="submit" id="pinBtn">' + esc(t().enter) + '</button></form>' +
        '<button class="btn linkbtn" data-action="reload">' + esc(t().back) + '</button></div>';
    },
    staff: function () { return S.staff.projector ? projectorHtml() : staffHtml(); },

    /* ---------------- posters ---------------- */
    qr: function () { return posterHtml(false); },
    qrRegister: function () { return posterHtml(true); }
  };

  function alertLine(text) {   // a short message on top of the wait screen
    var w = document.querySelector('.who');
    if (w && text) w.insertAdjacentHTML('afterend', '<div class="msg bad" role="alert">' + esc(text) + '</div>');
  }
  function whoHtml() {
    var V = S.voter;
    return '<div class="who">' + esc(t().hello(V.name)) + ' · <b>' + esc(groupLabel(V.group)) + '</b>' +
      (V.extra ? '<div class="small">' + esc(t().alsoHere(V.extra.name, groupLabel(V.extra.group))) + '</div>' : '') + '</div>';
  }
  // Who on this phone votes in this round: the person signed in, and the husband or wife added on the same phone.
  function votersFor(r) {
    var V = S.voter, out = [];
    if (!r || r.kind === 'nominate') return allowed(r || {}, V.group) ? [{ v: V, i: 0 }] : [];
    if (allowed(r, V.group)) out.push({ v: V, i: 0 });
    if (V.extra && allowed(r, V.extra.group)) out.push({ v: V.extra, i: 1 });
    return out;
  }
  // One ballot. On a phone shared by a couple there are two, each saved under that person's own sign-in.
  function ballotHtml(r, v, i, named) {
    var picks = v.picks[r.id] || [], multi = r.seats > 1, sent = v.sent[r.id], sfx = i ? '1' : '';
    var h = (named ? '<div class="ballot"><h3 class="ballot-for">' + esc(t().ballotFor(v.name)) + '</h3>' : '') + '<div role="' + (multi ? 'group' : 'radiogroup') + '">';
    r.candidates.forEach(function (c, j) {
      h += '<button type="button" class="opt" role="' + (multi ? 'checkbox' : 'radio') + '" aria-checked="' + (picks.indexOf(j) >= 0) + '" data-action="pick" data-c="' + j + '" data-v="' + i + '">' +
        '<span class="box" aria-hidden="true"></span><span>' + esc(c) + '</span></button>';
    });
    h += '</div><p class="limit" id="limit' + sfx + '" hidden></p><div id="msg' + sfx + '" class="msg bad" role="alert"></div>' +
      '<button class="btn primary" id="voteBtn' + sfx + '" data-action="sendVote" data-v="' + i + '">' + esc(sent ? t().changeVote : t().sendVote) + '</button>' +
      (sent ? '<div class="sent" id="sentOk' + sfx + '"><div class="sent-big">' + esc(t().voteSent) + '</div><div class="sent-small">' + esc(t().voteFix) + '</div></div>' +
        '<div class="unsaved" id="sentChanged' + sfx + '" role="alert" hidden>' + esc(t().voteNotChanged) + '</div>' : '');
    return h + (named ? '</div>' : '');
  }
  function staffLinkHtml() { return '<div class="foot"><button class="btn linkbtn" data-action="staff">' + esc(t().staffLink) + '</button></div>'; }

  // Registration: first name, last name(s), last 4 digits (Pastor, Dec 11 2026). A couple can register together.
  function regFormHtml(update) {
    var f = S.reg.form, m = S.reg.member;
    var h = '<div class="card"><h2>' + esc(update ? t().lookTitle : t().regNew) + '</h2>' + (update ? '' : '<p class="hint">' + esc(t().regOnly) + '</p>') +
      '<div id="msg" class="msg bad" role="alert"></div><form id="regForm" novalidate>' +
      field('rf', t().fFirst, textInput('rf', f.first, t().fFirstPh, 'text', ' autocapitalize="words" autocomplete="given-name"')) +
      field('rl', t().fLast, textInput('rl', f.last, t().fLastPh, 'text', ' autocapitalize="words" autocomplete="family-name"')) +
      field('rd', t().fDigits, textInput('rd', f.digits, '', 'tel', ' inputmode="numeric" class="digits" autocomplete="off"'), update && m ? t().fDigitsKeep(m.phoneLast4) : t().fDigitsHelp);
    if (!update) {
      h += '<div class="field"><button type="button" class="opt" role="checkbox" aria-checked="' + !!f.partner + '" data-action="regPartner"><span class="box" aria-hidden="true"></span><span>' + esc(t().addPartner) + '</span></button>' +
        '<p class="hint">' + esc(t().addPartnerHelp) + '</p></div>';
      if (f.partner) {
        h += '<fieldset class="partner"><legend>' + esc(t().partnerTitle) + '</legend>' +
          field('pf', t().fFirst, textInput('pf', f.pfirst, '', 'text', ' autocapitalize="words"')) +
          field('pl', t().fLast, textInput('pl', f.plast, '', 'text', ' autocapitalize="words"')) +
          '<div class="field"><button type="button" class="opt" role="checkbox" aria-checked="' + !!f.psame + '" data-action="regSame"><span class="box" aria-hidden="true"></span><span>' + esc(t().samePhone) + '</span></button></div>' +
          (f.psame ? '' : field('pd', t().fPartnerDigits, textInput('pd', f.pdigits, '', 'tel', ' inputmode="numeric" class="digits" autocomplete="off"'))) + '</fieldset>';
      }
    }
    return h + '<button class="btn primary" type="submit" id="regBtn">' + esc(update ? t().updSubmit : t().regSubmit) + '</button></form>' +
      '<button class="btn linkbtn" data-action="regHome">' + esc(t().back) + '</button></div>';
  }

  function countdownHtml() { return '<div class="cd"><div class="cd-num" id="cdNum">–</div><div class="cd-track"><i id="cdBar" style="width:100%"></i></div></div>'; }
  function tickCountdown() {
    var r = S.live && S.live.round;
    if (!r) return 0;
    var left = Math.max(0, r.endsAt - serverNow());
    var secs = Math.ceil(left / 1000);
    var total = Math.max(1, r.endsAt - r.startedAt);
    document.querySelectorAll('#cdNum').forEach(function (el) { el.textContent = secs; el.classList.toggle('low', secs <= 5); });
    document.querySelectorAll('#cdBar').forEach(function (el) { el.style.width = Math.min(100, 100 * left / total) + '%'; });
    document.querySelectorAll('#cdRing').forEach(function (el) { el.style.strokeDashoffset = String(100 - Math.min(100, 100 * left / total)); });
    document.querySelectorAll('#tvTimer').forEach(function (el) { el.classList.toggle('low', secs <= 10 && left > 0); el.classList.toggle('over', left <= 0); });
    return left;
  }

  // Members and the church screen: the winner's name only, big and glowing. No vote counts.
  function winnerHtml(w, proj) {
    var cls = 'winner' + (proj ? ' proj-win' : '') + (w.state !== 'empty' && w.elected && w.elected.length && isBig(w) ? ' win-big' : '');
    var head = '<img class="win-logo" src="' + LOGO + '" alt="' + esc(cfg.church_name || 'ICP Clermont') + '">' +
      '<span class="listbadge">' + esc(w.lista) + '</span><div class="win-pos">' + esc(posName(w)) + '</div>';
    if (w.state === 'empty') return '<div class="' + cls + ' quiet" role="status">' + head + '<p class="win-tie">' + esc(t().winEmpty) + '</p></div>';
    var h = '<div class="' + cls + '" role="status">' + head;
    if (w.elected.length) {
      h += '<div class="win-stars" aria-hidden="true">★ ★ ★</div><div class="win-names' + (w.elected.length > 1 ? ' many' : '') + '">' +
        w.elected.map(function (n) { return '<div class="win-name">' + esc(n) + '</div>'; }).join('') + '</div>' +
        '<span class="win-label">' + esc(t().winWord(w.who, w.elected.length)) + '</span>';
    }
    if (w.state === 'tie') h += '<div class="win-tie"><b>' + esc(t().winTie) + '</b> · ' + esc(t().winTieBody) +
      '<div class="win-tied">' + w.tied.map(esc).join(' · ') + '</div></div>';
    return h + '</div>';
  }

  /* ---------------- winner reveal: lights, drum roll, fireworks ---------------- */
  // Presidente / Presidenta: about 2.7 s of sweeping lights and a drum roll, then the name pops up
  // in 3D with fireworks around it. Every other position: a short shimmer and one small sparkle.
  // Only the church screen makes sound, so a room full of phones does not echo. Each winner plays
  // once per screen, and only while fresh (a phone that opens later sees the card, no replay).
  var RV = { done: {}, gen: 0 };
  var AU = { ctx: null, noise: null };
  function isBig(w) { return /^presiden/i.test(String(w.es || '').trim()); }
  function calm() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function reveal(w, proj) {
    if (!w || w.state !== 'done' || !w.elected || !w.elected.length || !w.at) return;
    var key = w.id + ':' + w.at;
    if (RV.done[key]) return;
    RV.done[key] = true;
    if (serverNow() - w.at > 15000 || calm()) return;
    var big = isBig(w), card = document.querySelector('.winner');
    if (!card) return;
    document.body.setAttribute('data-last-reveal', big ? 'big' : 'small');
    if (!big) {
      card.classList.add('win-pop');
      if (proj) sound('chime');
      setTimeout(function () { fireworks(false, proj); }, 300);
      return;
    }
    card.classList.add('win-wait');
    var old = $('reveal'); if (old) old.parentNode.removeChild(old);
    var ov = document.createElement('div');
    ov.id = 'reveal'; ov.className = 'reveal' + (proj ? ' proj' : '');
    ov.innerHTML = '<div class="rv-beam b1"></div><div class="rv-beam b2"></div><div class="rv-beam b3"></div>' +
      '<div class="rv-core"><img class="rv-logo" src="' + LOGO + '" alt=""><div class="rv-list">' + esc(w.lista) + '</div>' +
      '<div class="rv-pos">' + esc(posName(w)) + '</div><div class="rv-drum">' + esc(t().revealDrum) +
      '<span class="rv-dots"><i>.</i><i>.</i><i>.</i></span></div></div><div class="rv-flash"></div>';
    document.body.appendChild(ov);
    if (proj) sound('roll');
    var fired = false;
    var finish = function () {
      if (fired) return; fired = true;
      ov.classList.add('boom');
      if (proj) sound('boom');
      var c = document.querySelector('.winner');
      if (c) { c.classList.remove('win-wait'); c.classList.add('win-pop'); }
      fireworks(true, proj);
      setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 700);
    };
    ov.addEventListener('click', finish);   // a tap skips the drum roll
    setTimeout(finish, 2700);
  }
  function fireworks(big, proj) {
    var gen = ++RV.gen;
    var cv = $('fw');
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'fw'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); }
    var ctx = cv.getContext && cv.getContext('2d');
    if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W = 0, H = 0;
    var fit = function () { W = window.innerWidth; H = window.innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    fit();
    var colors = ['#d4a017', '#f2c94c', '#0f538a', '#2f80ed', '#d64545', '#27ae60', '#9b51e0', '#e67e22'];
    var pick = function () { return colors[Math.floor(Math.random() * colors.length)]; };
    var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
    var parts = [], rockets = [], start = Date.now(), last = start, every = 650;
    var span = big ? (proj ? 30 * 60000 : 9000) : 900;   // how long new bursts keep coming
    var spot = function () {
      var n = document.querySelector('.winner .win-names') || document.querySelector('.winner');
      if (!n) return null;
      var r = n.getBoundingClientRect(), a = Math.random() * Math.PI * 2;
      var rx = r.width / 2 + (big ? 30 + Math.random() * 70 : 10 + Math.random() * 30);
      var ry = r.height / 2 + (big ? 40 + Math.random() * 80 : 10 + Math.random() * 30);
      return { x: clamp(r.left + r.width / 2 + Math.cos(a) * rx, 16, W - 16), y: clamp(r.top + r.height / 2 + Math.sin(a) * ry, 16, H - 16) };
    };
    var burst = function (x, y, n, speed) {
      var c1 = pick(), c2 = pick();
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2, v = speed * (0.35 + Math.random() * 0.65);
        parts.push({ x: x, y: y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, decay: 0.011 + Math.random() * 0.012, c: i % 3 ? c1 : c2, w: big ? (proj ? 3.2 : 2.4) : 1.8 });
      }
    };
    var launch = function () {
      var p = spot(); if (!p) return;
      if (big) rockets.push({ x0: p.x + (Math.random() - 0.5) * 50, y0: Math.min(H + 10, p.y + 170), x: p.x, y: p.y, tx: p.x, ty: p.y, t: 0 });
      else burst(p.x, p.y, 18, 2.1);
    };
    launch(); setTimeout(launch, big ? 180 : 260);
    var frame = function () {
      if (gen !== RV.gen) return;   // a newer winner took over the canvas
      var now = Date.now();
      if (!document.querySelector('.winner') || (now - start > span && !parts.length && !rockets.length)) {
        ctx.clearRect(0, 0, W, H); if (cv.parentNode) cv.parentNode.removeChild(cv); return;
      }
      if (W !== window.innerWidth || H !== window.innerHeight) fit();
      if (big && now - start < span && now - last > every) { last = now; launch(); if (now - start > 6000) every = 1300; }
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round';
      rockets = rockets.filter(function (rk) {
        var px = rk.x0 + (rk.tx - rk.x0) * rk.t, py = rk.y0 + (rk.ty - rk.y0) * rk.t;
        rk.t = Math.min(1, rk.t + 1 / 20);
        var x = rk.x0 + (rk.tx - rk.x0) * rk.t, y = rk.y0 + (rk.ty - rk.y0) * rk.t;
        ctx.globalAlpha = 0.9; ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(px, py + 14); ctx.lineTo(x, y); ctx.stroke();
        if (rk.t >= 1) { burst(rk.tx, rk.ty, proj ? 72 : 46, proj ? 5.4 : 3.6); return false; }
        return true;
      });
      parts = parts.filter(function (p) {
        p.px = p.x; p.py = p.y;
        p.vx *= 0.975; p.vy = p.vy * 0.975 + 0.045;
        p.x += p.vx; p.y += p.vy; p.life -= p.decay;
        if (p.life <= 0) return false;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.2));
        ctx.strokeStyle = p.c; ctx.lineWidth = p.w;
        ctx.beginPath(); ctx.moveTo(p.px - p.vx * 1.5, p.py - p.vy * 1.5); ctx.lineTo(p.x, p.y); ctx.stroke();
        return true;
      });
      ctx.globalAlpha = 1;
      (window.requestAnimationFrame || function (f) { return setTimeout(f, 16); })(frame);
    };
    (window.requestAnimationFrame || function (f) { return setTimeout(f, 16); })(frame);
  }
  // Sound is made on the spot (no audio files): a snare roll, a cymbal and a low boom, or a soft chime.
  function soundIsOn() { return store.get('cv.sound') !== 'off'; }
  function audioCtx() {
    if (!AU.ctx) {
      var A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      try { AU.ctx = new A(); } catch (e) { return null; }
    }
    if (AU.ctx.state === 'suspended' && AU.ctx.resume) { try { AU.ctx.resume(); } catch (e) { /* ignore */ } }
    return AU.ctx;
  }
  // Browsers only allow sound after a tap: any tap on the leaders' screen (like "Modo pantalla") unlocks it.
  document.addEventListener('pointerdown', function () { if (S.screen === 'staff') audioCtx(); }, true);
  function sound(kind) {
    var ac = AU.ctx;
    if (!soundIsOn() || !ac || ac.state !== 'running') return;
    try {
      if (!AU.noise) {
        AU.noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        var d = AU.noise.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      var out = ac.createGain(); out.gain.value = 0.9; out.connect(ac.destination);
      var t0 = ac.currentTime + 0.02;
      var env = function (g, t, peak, len) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + len); };
      if (kind === 'roll') {
        var dur = 2.6, rate = 24, n = Math.floor(dur * rate);
        for (var k = 0; k < n; k++) {
          var t = t0 + k / rate + (Math.random() - 0.5) * 0.006, x = k / n;
          var src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
          src.buffer = AU.noise; bp.type = 'bandpass'; bp.frequency.value = 1500 + Math.random() * 700; bp.Q.value = 0.9;
          env(g, t, 0.06 + 0.45 * x * x, 0.09);
          src.connect(bp); bp.connect(g); g.connect(out); src.start(t, Math.random() * 0.5); src.stop(t + 0.12);
        }
        var o = ac.createOscillator(), og = ac.createGain();
        o.type = 'triangle'; o.frequency.value = 72;
        og.gain.setValueAtTime(0.0001, t0); og.gain.exponentialRampToValueAtTime(0.2, t0 + dur); og.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.12);
        o.connect(og); og.connect(out); o.start(t0); o.stop(t0 + dur + 0.2);
      } else if (kind === 'boom') {
        var cr = ac.createBufferSource(), hp = ac.createBiquadFilter(), cg = ac.createGain();
        cr.buffer = AU.noise; cr.loop = true; hp.type = 'highpass'; hp.frequency.value = 4500;
        env(cg, t0, 0.45, 2.2);
        cr.connect(hp); hp.connect(cg); cg.connect(out); cr.start(t0); cr.stop(t0 + 2.3);
        var kick = ac.createOscillator(), kg = ac.createGain();
        kick.frequency.setValueAtTime(140, t0); kick.frequency.exponentialRampToValueAtTime(42, t0 + 0.35);
        env(kg, t0, 0.9, 0.9);
        kick.connect(kg); kg.connect(out); kick.start(t0); kick.stop(t0 + 1);
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {   // a bright major chord rising
          var no = ac.createOscillator(), ng = ac.createGain(), tt = t0 + 0.05 + i * 0.06;
          no.type = 'triangle'; no.frequency.value = f; env(ng, tt, 0.12, 1.6);
          no.connect(ng); ng.connect(out); no.start(tt); no.stop(tt + 1.7);
        });
      } else {
        [[1318.5, 0], [1975.5, 0.13]].forEach(function (nt) {
          var co = ac.createOscillator(), cg2 = ac.createGain(), tc = t0 + nt[1];
          co.type = 'sine'; co.frequency.value = nt[0]; env(cg2, tc, 0.14, 1.1);
          co.connect(cg2); cg2.connect(out); co.start(tc); co.stop(tc + 1.2);
        });
      }
    } catch (e) { /* sound is a nice-to-have; never break the screen */ }
  }

  function roundResultHtml(res, noTitle) {
    if (res.manual) {
      return (noTitle ? '' : '<span class="listbadge">' + esc(res.lista) + '</span><h3>' + esc(posName(res)) + '</h3>') +
        '<p class="small muted">' + esc(res.declared ? t().declaredBy(res.by || '') : t().manualBy(res.by || '')) + '</p>' + res.rows.map(function (row) {
          return '<div class="res-row lead"><div class="res-top"><span class="nm">' + esc(row.name) + ' <span class="badge b-ok">' + esc(t().elected) + '</span></span></div></div>';
        }).join('');
    }
    var h = noTitle ? '<p class="muted small">' + esc(t().voters(res.voters)) + '</p>' :
      '<span class="listbadge">' + esc(res.lista) + '</span><h3>' + esc(posName(res)) + ' <span class="muted small">· ' + esc(t().voters(res.voters)) + '</span></h3>';
    if (res.carry && res.carry.length) h += '<p class="small">' + esc(t().elected) + ': <b>' + res.carry.map(esc).join(', ') + '</b></p>';
    res.rows.forEach(function (row) {
      var badge = row.mark === 'top' ? '<span class="badge b-ok">' + esc(t().elected) + '</span>' : (row.mark === 'tie' ? '<span class="badge b-warn">' + esc(t().tie) + '</span>' : '');
      h += '<div class="res-row' + (row.mark === 'top' ? ' lead' : '') + '"><div class="res-top"><span class="nm">' + esc(row.name) + ' ' + badge + '</span>' +
        '<span class="v">' + esc(t().votes(row.votes)) + ' · ' + row.pct + '%</span></div><div class="bar"><i style="width:' + Math.min(100, row.pct) + '%"></i></div></div>';
    });
    return h;
  }

  function summaryHtml(list) {
    var h = '<h2>' + esc(t().resultsTitle) + '</h2>', lastList = '';
    list.forEach(function (p) {
      if (p.lista !== lastList) { h += '<div class="grouphead">' + esc(p.lista) + '</div>'; lastList = p.lista; }
      var st = p.state === 'done' ? '<b>' + (p.elected.length ? p.elected.map(esc).join(', ') : '–') + '</b>' :
        p.state === 'tie' ? '<span class="badge b-warn">' + esc(t().tieNeeds) + '</span> ' + p.tied.map(esc).join(', ') :
        p.state === 'empty' ? '<span class="muted">' + esc(t().noVotes) + '</span>' : '<span class="muted">' + esc(t().pending) + '</span>';
      h += '<div class="member"><div class="nm">' + esc(posName(p)) + '</div><div>' + st + '</div></div>';
    });
    return h;
  }

  function summaryText(list) {
    var L = [(cfg.church_name ? cfg.church_name + ' · ' : '') + (S.lang === 'en' ? cfg.title_en : cfg.title_es)], lastList = '';
    list.forEach(function (p) {
      if (p.lista !== lastList) { L.push('', p.lista.toUpperCase()); lastList = p.lista; }
      var st = p.state === 'done' ? p.elected.join(', ') : p.state === 'tie' ? t().tieNeeds + ' (' + p.tied.join(', ') + ')' : p.state === 'empty' ? t().noVotes : t().pending;
      L.push(posName(p) + ': ' + st);
      if (p.last && p.last.manual) L.push('   ' + t().manualBy(p.last.by || ''));
      else if (p.last) p.last.rows.forEach(function (r) { L.push('   ' + r.name + ' ' + r.votes); });
    });
    return L.join('\n');
  }

  function posterHtml(reg) {
    var es = T.es, en = T.en;
    var url = siteUrl(reg ? '?page=registro' : '');
    return '<div class="poster"><img class="plogo" src="' + LOGO + '" alt="' + esc(cfg.church_name || '') + '">' +
      '<h1>' + esc(reg ? es.regTitle : cfg.title_es) + '</h1><div class="muted">' + esc(reg ? en.regTitle : cfg.title_en) + '</div><div class="rule"></div>' +
      '<div class="qr">' + qrSvg(url) + '</div>' +
      '<div class="scan">' + esc(reg ? es.scanReg : es.scan) + '</div><div class="muted" style="font-size:20px;font-weight:700">' + esc(reg ? en.scanReg : en.scan) + '</div>' +
      '<ol>' + [1, 2, 3].map(function (n) {
        var k = (reg ? 'rstep' : 'step') + n;
        return '<li>' + esc(es[k]) + '<br><span class="muted small">' + esc(en[k]) + '</span></li>';
      }).join('') + '</ol><p class="small" style="margin:12px 0 0">' + esc(es.noOpen) + '<br><span class="muted">' + esc(en.noOpen) + '</span></p><div class="url">' + esc(url) + '</div></div>' +
      '<div class="noprint" style="margin-top:14px"><p class="muted small center">' + esc(es.posterHelp) + ' · ' + esc(en.posterHelp) + '</p>' +
      '<button class="btn primary" data-action="print">' + esc(es.print) + ' / ' + esc(en.print) + '</button></div>';
  }

  /* ---------------- staff panel ---------------- */
  function roleName(r) { return { director: t().roleDirector, pastor: t().rolePastor, secretary: t().roleSecretary, treasurer: t().roleTreasurer }[r] || r; }
  function staffHtml() {
    var st = S.staff;
    if (st.acta && st.data) return '<div class="noprint row" style="margin-bottom:12px"><button class="btn secondary" data-action="actaBack">‹ ' + esc(t().back) + '</button>' +
      '<button class="btn primary" data-action="actaPrint">' + esc(t().print) + '</button></div>' + actaHtml();
    var tabs = [['live', t().tLive], ['members', t().tMembers], ['results', t().tResults]];
    var h = '<div style="margin-bottom:12px">' +
      '<b>' + esc(t().staffTitle) + '</b> <span class="badge b-mut">' + esc(roleName(st.role)) + '</span></div>' +
      '<div class="tabs" role="tablist">' + tabs.map(function (x) {
        return '<button class="tab" role="tab" aria-selected="' + (st.tab === x[0]) + '" data-action="tab" data-tab="' + x[0] + '">' + esc(x[1]) + '</button>';
      }).join('') + '</div><div id="msg" class="msg" role="status"></div>';
    if (st.tab === 'live') h += st.data ? liveTabHtml() : spinner();
    else if (st.tab === 'members') h += membersTabHtml();
    else h += st.data ? resultsTabHtml() : spinner();
    // Sign out lives at the very bottom, away from the vote buttons, and asks first.
    h += '<div class="staff-out"><button class="btn secondary" data-action="staffOut">' + esc(t().signOut) + '</button></div>';
    return h;
  }

  function liveTabHtml() {
    var d = S.staff.data, m = d.meeting, live = d.live || {}, r = live.round, st = S.staff;
    if (st.pos && summaryFor(st.pos)) return positionScreenHtml(st.pos);
    st.pos = null;
    var h = '';
    if (!m || !m.open) {
      h += '<div class="card center">' + (can('meeting') ? '<button class="btn primary big" data-action="openMeeting">' + esc(t().openMeeting) + '</button>' : '<p class="muted">' + esc(t().waitMeeting) + '</p>') + '</div>';
    } else {
      h += '<div class="card"><div class="row" style="justify-content:space-between;align-items:center"><div><div class="hint" style="margin:0">' + esc(t().roomCode) + '</div><div class="roomcode">' + esc(m.code) + '</div></div>' +
        '<div style="text-align:right"><div class="hint" style="margin:0">' + esc(t().present) + '</div><div style="font-size:28px;font-weight:800" id="presTotal">' + d.present.total + '</div>' +
        '<div class="small muted" id="presSplit">' + presentSplit(d.present) + '</div></div></div>' +
        '<button class="btn secondary" data-action="projector" style="margin-top:12px">' + esc(t().projector) + '</button>' +
        '<div class="row" style="margin-top:8px"><button class="btn secondary" data-action="present">' + esc(st.presentOpen ? t().presentClose : t().presentOpen) + '</button>' +
        (can('meeting') ? '<button class="btn secondary" data-action="newCode">' + esc(t().newCode) + '</button>' : '') + '</div></div>';
      h += doorHtml(d.checkins);   // people waiting at the door come first, above the present list
      if (st.presentOpen) h += presentHtml();
    }
    if (r && r.status === 'open') h += liveBannerHtml(r);
    h += positionsHtml(r);
    if (m && m.open && can('meeting')) h += '<div class="card"><button class="btn secondary" data-action="closeMeeting">' + esc(t().closeMeeting) + '</button></div>';
    return h;
  }
  // Phones waiting at the door for one of the 4 leaders (not registered, or registered but not approved).
  function doorHtml(list) {
    if (!list || !list.length) return '';
    return '<div class="card door-card"><h3>' + esc(t().doorTitle(list.length)) + '</h3>' + list.map(function (c) {
      return '<div class="member"><div><div class="nm">' + esc(c.name) + ' <span class="small muted">···' + esc(c.last4) + '</span></div>' +
        '<span class="small muted">' + esc(groupLabel(c.group)) + ' · ' + esc(t().doorWhy[c.why] || '') + '</span>' +
        (c.same && c.same.length ? '<div class="small"><b>' + esc(t().doorSame) + '</b> ' + esc(c.same.join(', ')) + '</div>' : '') + '</div>' +
        (can('members') ? '<div class="row" style="gap:6px;flex:0 0 auto"><button class="mini ok" data-action="doorYes" data-id="' + esc(c.ticket) + '">' + esc(t().doorYes) + '</button>' +
          '<button class="mini" data-action="doorNo" data-id="' + esc(c.ticket) + '">' + esc(t().doorNo) + '</button></div>' : '') + '</div>';
    }).join('') + '</div>';
  }
  function presentHtml() {
    var pr = S.staff.present, h = '<div class="card present-card"><h3>' + esc(t().present) + '</h3>';
    if (!pr) return h + spinner() + '</div>';
    if (!pr.present.length) h += '<p class="muted">' + esc(t().presentNone) + '</p>';
    [['men', t().men], ['women', t().women], ['youth', t().youth]].forEach(function (g) {
      var list = pr.present.filter(function (x) { return x.group === g[0]; });
      if (!list.length) return;
      h += '<div class="grouphead">' + esc(g[1]) + ' · ' + list.length + '</div>';
      list.forEach(function (x) {
        h += '<div class="member"><div><div class="nm">' + esc(x.name) + '</div><span class="small muted">' + esc(x.at) + '</span>' +
          (x.n > 1 ? ' <span class="badge b-warn">' + esc(t().signedTimes(x.n)) + '</span>' : '') +
          (x.w === 'list' ? ' <span class="badge b-warn">' + esc(t().wPartial) + '</span>' : x.w === 'door' ? ' <span class="badge">' + esc(t().wDoor) + '</span>' : '') + '</div>' +
          (can('members') ? '<button class="mini" data-action="kick" data-id="' + esc(x.id) + '" data-name="' + esc(x.name) + '">' + esc(t().kick) + '</button>' : '') + '</div>';
      });
    });
    if (pr.kicked.length) {
      h += '<div class="grouphead">' + esc(t().kickedTitle) + '</div>' + pr.kicked.map(function (x) {
        return '<div class="member"><div class="nm" style="text-decoration:line-through;opacity:.7">' + esc(x.name) + '</div>' +
          (can('members') ? '<button class="mini" data-action="allow" data-id="' + esc(x.id) + '">' + esc(t().allow) + '</button>' : '') + '</div>';
      }).join('');
    }
    return h + '</div>';
  }
  function loadPresent() {
    var st = S.staff;
    return call('staffPresent', st.token).then(function (res) {
      if (!res.ok || S.screen !== 'staff') return;
      st.present = res;
      if (st.tab === 'live' && !st.pos && st.presentOpen && !(document.activeElement && /^(addName|resetWord)$/.test(document.activeElement.id))) { stopTimers(); render(); }
    });
  }
  function presentSplit(p) { return esc(t().men) + ' ' + p.men + ' · ' + esc(t().women) + ' ' + p.women + ' · ' + esc(t().youth) + ' ' + p.youth + (p.partial ? ' · ' + esc(t().partialCount(p.partial)) : ''); }
  function summaryFor(key) {
    var sum = (S.staff.data && S.staff.data.summary) || [];
    for (var i = 0; i < sum.length; i++) if (sum[i].key === key) return sum[i];
    return null;
  }
  function nextPosition(key) {
    var sum = (S.staff.data && S.staff.data.summary) || [], i = -1;
    for (var k = 0; k < sum.length; k++) if (sum[k].key === key) i = k;
    for (var j = 1; j < sum.length; j++) { var p = sum[(i + j) % sum.length]; if (p.state !== 'done') return p; }
    return null;
  }
  function liveBannerHtml(r) {
    return '<button class="livebanner" data-action="openPos" data-key="' + esc(r.posKey) + '"><span><span class="dot" aria-hidden="true"></span><b>' + esc(r.kind === 'nominate' ? t().propsLive : t().liveNow) + ':</b> ' +
      esc(posName(r)) + ' <span class="lb-list">· ' + esc(r.lista) + '</span></span><span class="lb-open">' + esc(t().openIt) + ' ›</span></button>';
  }
  function lastResultFor(roundId) {
    var sum = (S.staff.data && S.staff.data.summary) || [];
    for (var i = 0; i < sum.length; i++) if (sum[i].last && sum[i].last.id === roundId) return sum[i].last;
    return S.staff.lastResult && S.staff.lastResult.id === roundId ? S.staff.lastResult : null;
  }

  // Names so far on a position that has not been voted yet (registrations show up right away).
  function candLine(key) {
    var cl = ((S.staff.data && S.staff.data.cands) || {})[key];
    if (!cl) return esc(t().pending);
    if (!cl.length) return '<span class="tc-none">' + esc(t().tileNoCands) + '</span>';
    return '<span class="tc">' + esc(t().tileCands(cl.length)) + ':</span> ' + cl.slice(0, 4).map(function (x) {
      return esc(x.n) + (x.w ? ' <i>(' + esc(t().tileWaiting) + ')</i>' : x.q ? ' <i>(' + esc(t().stProposed.toLowerCase()) + ')</i>' : '');
    }).join(', ') + (cl.length > 4 ? ' +' + (cl.length - 4) : '');
  }

  // The leaders' list: one tile per position. Finished positions turn gold with the winner's name.
  function positionsHtml(r) {
    var sum = (S.staff.data && S.staff.data.summary) || [];
    var done = sum.filter(function (p) { return p.state === 'done'; }).length;
    var h = '<div class="card"><h3>' + esc(t().positions) + '</h3><p class="hint">' + esc(t().pickPosition) + '</p>' +
      '<div class="progress"><div class="small"><b>' + esc(t().progress(done, sum.length)) + '</b></div><div class="bar"><i style="width:' + (sum.length ? Math.round(done * 100 / sum.length) : 0) + '%"></i></div></div>';
    var lastList = '';
    sum.forEach(function (p) {
      if (p.lista !== lastList) { h += '<div class="grouphead">' + esc(p.lista) + '</div>'; lastList = p.lista; }
      var isLive = r && r.status === 'open' && r.posKey === p.key;
      var cls = isLive ? 'live' : (p.state === 'pending' ? '' : p.state);
      var line = isLive ? '<span class="dot" aria-hidden="true"></span>' + esc(r.kind === 'nominate' ? t().propsLive : t().stLive) :
        p.state === 'done' ? '★ ' + p.elected.map(esc).join(', ') :
        p.state === 'tie' ? esc(t().tieNeeds) : p.state === 'empty' ? esc(t().noVotes) :
        candLine(p.key) + (((S.staff.data.nominations || {})[p.key] || {}).people ? ' · ' + esc(t().nomTile(S.staff.data.nominations[p.key].people)) : '');
      h += '<button class="tile ' + cls + '" data-action="openPos" data-key="' + esc(p.key) + '"><span class="tile-body"><span class="tt">' + esc(posName(p)) + '</span>' +
        '<span class="ts">' + esc(whoLabel(p.who)) + ' · ' + esc(t().voteFor(p.seats)) + '</span><span class="tw">' + line + '</span></span>' +
        '<span class="chev" aria-hidden="true">›</span></button>';
    });
    return h + '</div>';
  }

  // One position on its own screen: names, start button, countdown, result, next position.
  function nomTopHtml(nd) {
    return nd.top.length ? '<ol class="namelist">' + nd.top.map(function (x) { return '<li>' + esc(x.name) + ' <span class="badge b-mut">' + x.count + '</span></li>'; }).join('') + '</ol>'
      : '<p class="muted">' + esc(t().nomNoneYet) + '</p>';
  }
  function nomsCardHtml(p, running) {
    var d = S.staff.data, nd = (d.nominations || {})[p.key] || { people: 0, top: [] }, open = d.meeting && d.meeting.open;
    return '<div class="card nomcard"><h3>' + esc(t().nomsCard) + '</h3><p class="center recv"><b id="nomPeople">' + nd.people + '</b> <span id="nomPeopleLbl">' + esc(t().nomPeople(nd.people)) + '</span></p>' +
      '<div id="nomTop">' + nomTopHtml(nd) + '</div>' +
      (can('candidates') ? '<button class="btn primary big" data-action="closeNoms" data-key="' + esc(p.key) + '"' + (!open || running ? ' disabled' : '') + '>' + esc(t().closeNoms) + '</button>' : '') + '</div>';
  }
  function positionScreenHtml(key) {
    var st = S.staff, d = st.data, m = d.meeting, live = d.live || {}, r = live.round, p = summaryFor(key);
    var mine = r && r.posKey === key, running = r && r.status === 'open';
    var h = '<button class="backbtn" data-action="backToList">‹ ' + esc(t().backToList) + '</button>';
    if (m && m.open) h += doorHtml(d.checkins);   // people at the door are seen from every screen
    if (running && !mine) h += liveBannerHtml(r);
    h += '<div class="card poshead"><span class="listbadge">' + esc(p.lista) + ' · ' + esc(whoLabel(p.who)) + '</span>' +
      '<h2 class="pos-h">' + esc(posName(p)) + (mine && r.tieOf ? ' <span class="badge b-warn">' + esc(t().startTie) + '</span>' : '') + '</h2>' +
      '<div class="muted">' + esc(t().voteFor(p.seats)) + '</div>' +
      (p.state === 'done' && !(mine && running) ? '<div class="gold-chip">★ ' + p.elected.map(esc).join(', ') + '</div>' : '') + '</div>';

    if (mine && running && r.kind === 'nominate') {   // proposals are open: countdown and how many came in
      h += '<div class="card"><h3>' + esc(t().propsLive) + '</h3>' + countdownHtml() + '<p class="center recv"><b id="votesRecv">' + d.votesReceived + '</b> ' + esc(t().propsReceived) + '</p>' +
        (can('rounds') ? '<div class="row" style="margin-top:6px"><button class="btn secondary" data-action="addTime">' + esc(t().addTime) + '</button><button class="btn secondary" data-action="stopNow">' + esc(t().stopNow) + '</button></div>' : '') + '</div>';
      return h;
    }
    if (mine && running) {   // the vote is on: countdown, votes received, the names in large type
      h += '<div class="card">' + countdownHtml() + '<p class="center recv"><b id="votesRecv">' + d.votesReceived + '</b> ' + esc(t().received) + '</p>' +
        '<h3>' + esc(t().onBallot) + '</h3><ol class="namelist">' + r.candidates.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ol>' +
        (can('rounds') ? '<div class="row" style="margin-top:6px"><button class="btn secondary" data-action="addTime">' + esc(t().addTime) + '</button><button class="btn secondary" data-action="stopNow">' + esc(t().stopNow) + '</button></div>' : '') + '</div>';
      return h;
    }

    var voteMine = mine && r.kind !== 'nominate';
    var res = voteMine && r.status === 'closed' ? lastResultFor(r.id) : p.last;
    if (voteMine && r.status === 'closed' && !res) h += '<div class="card center"><p class="muted">' + esc(t().counting) + '</p>' + spinner() + '</div>';
    else if (res) {
      h += '<div class="card"><h3>' + esc(t().resultLeaders) + '</h3>' + roundResultHtml(res, true);
      if (voteMine && r.status === 'closed' && can('rounds')) {
        h += '<button class="btn secondary" data-action="showResult" data-show="' + (live.show ? '0' : '1') + '" style="margin-top:12px">' + esc(live.show ? t().hideOnScreen : t().showOnScreen) + '</button>' +
          '<p class="small muted center" style="margin:6px 0 0">' + esc(t().winNote) + '</p>';
      }
      if (p.state === 'tie' && can('rounds')) h += '<button class="btn primary big" data-action="tieBreak" data-round="' + esc(p.last.id) + '" data-key="' + esc(p.key) + '"' + (running ? ' disabled' : '') + '>' + esc(t().startTie) + '</button>';
      var nx = nextPosition(key);
      if (p.state !== 'tie' && nx) h += '<button class="btn primary big" data-action="openPos" data-key="' + esc(nx.key) + '">' + esc(t().nextPosBtn(posName(nx) + ' · ' + nx.lista)) + ' →</button>';
      h += '</div>';
    }
    if (cfg.nominations_on_phone && (live.nomClosed || []).indexOf(key) < 0 && p.state !== 'done' && !(mine && running)) h += nomsCardHtml(p, running);
    h += candidatesCardHtml(p, running);
    if (can('manual') && !running && st.cands) {
      var act = st.cands.filter(function (c) { return c.state === 'active'; });
      if (act.length) {
        h += '<div class="card"><details class="manual"><summary>' + esc(t().manualTitle) + '</summary><p class="small muted" style="margin-top:8px">' + esc(t().manualHelp) + '</p>' +
          act.map(function (c) { return '<label class="manual-row"><input type="checkbox" class="manual-pick" value="' + esc(c.name) + '"> ' + esc(c.name) + '</label>'; }).join('') +
          '<button class="btn secondary" data-action="manualSave" data-key="' + esc(p.key) + '" style="margin-top:10px">' + esc(t().manualSave) + '</button></details></div>';
      }
    }
    return h;
  }

  function candidatesCardHtml(p, roundRunning) {
    var st = S.staff, list = st.cands, m = st.data.meeting;
    var h = '<div class="card cands-card"><h3>' + esc(t().candidates) + '</h3>';
    if (!list) return h + spinner() + '</div>';
    var active = list.filter(function (c) { return c.state === 'active'; });
    var pending = list.filter(function (c) { return c.state === 'proposed'; }).length;
    if (!list.length) h += '<p class="muted">' + esc(t().noCands) + '</p>';
    var rank = function (c) { return c.state === 'proposed' ? (c.incumbent ? 0 : 0.5) : c.state === 'taken' ? 2 : 1; };
    list.slice().sort(function (a, b) { return rank(a) - rank(b); }).forEach(function (c) {
      var badge = c.state === 'active' ? 'b-ok' : (c.state === 'withdrawn' || c.state === 'taken') ? 'b-mut' : 'b-warn';
      var lbl = c.state === 'active' ? t().stActive : c.state === 'withdrawn' ? t().stWithdrawn : c.state === 'proposed' ? t().stProposed :
        c.state === 'taken' ? t().stTaken(posName(c.takenBy || {})) : t().stWaiting;
      var prop = /^Propuesta/.test(c.source || '') ? (Number(String(c.source).replace(/\D+/g, '')) || 1) : 0;
      var src = c.incumbent ? t().srcIncumbent(c.source) : prop ? t().srcProp(prop) : (c.source === 'Registro' ? t().srcReg : t().srcFloor);
      var req = c.incumbent && c.request ? '<span class="badge ' + (c.request === 'stay' ? 'b-ok' : 'b-warn') + '">' + esc(c.request === 'stay' ? t().reqStay : t().reqLeave) + '</span>' : '';
      var btn = !can('candidates') || c.state === 'waiting' || c.state === 'taken' ? '' : c.state === 'proposed' ?
        '<span class="answer"><button class="mini solid ok" data-action="accept" data-id="' + esc(c.id) + '">' + esc(c.incumbent ? t().incStays : t().accept) + '</button><button class="mini" data-action="decline" data-id="' + esc(c.id) + '">' + esc(c.incumbent ? t().incLeaves : t().decline) + '</button></span>' :
        '<button class="mini" data-action="' + (c.state === 'active' ? 'withdraw' : 'restore') + '" data-id="' + esc(c.id) + '">' + esc(c.state === 'active' ? t().withdraw : t().restore) + '</button>';
      h += '<div class="member' + (c.state === 'proposed' ? ' proposed' : c.state === 'taken' ? ' taken' : '') + '"><div><div class="nm"' + (c.state === 'withdrawn' || c.state === 'taken' ? ' style="text-decoration:line-through;opacity:.7"' : '') + '>' + esc(c.name) + '</div>' +
        '<span class="badge ' + badge + '">' + esc(lbl) + '</span><span class="badge ' + (c.incumbent ? 'b-gold' : 'b-mut') + '">' + esc(src) + '</span>' + req + '</div>' + btn + '</div>';
    });
    if (can('candidates')) {
      h += '<div class="field" style="margin-top:12px"><label for="addName">' + esc(t().addName) + '</label><div class="inline">' +
        textInput('addName', '', t().addNamePh, 'text', ' autocapitalize="words"') + '<button class="mini solid" data-action="addCand">' + esc(t().add) + '</button></div></div>';
    }
    if (can('rounds')) {
      var secs = cfg.seconds_per_position || 30, open = m && m.open, redo = p.state === 'done';
      if (!cfg.nominations_on_phone) h += '<button class="btn secondary big propbtn" data-action="openProps" data-key="' + esc(p.key) + '"' + (!open || roundRunning ? ' disabled' : '') + '>' + esc(t().openProps(cfg.seconds_for_proposals || 30)) + '</button>';
      var sd = S.staff.data || {}, nomsWaiting = cfg.nominations_on_phone && p.state !== 'done' && ((sd.live && sd.live.nomClosed) || []).indexOf(p.key) < 0 && ((sd.nominations || {})[p.key] || {}).people > 0;
      var why = !open ? t().whyMeeting : roundRunning ? t().whyRunning : pending ? t().whyPending(pending) : !active.length ? t().whyCands : '';
      if (!why && nomsWaiting) h += '<p class="why">' + esc(t().nomsSkip(((sd.nominations || {})[p.key] || {}).people)) + '</p>';
      var unopposed = !redo && active.length >= 1 && active.length <= p.seats;   // only candidate: the Pastor declares after a seconded motion
      if (unopposed && can('candidates')) h += '<button class="btn primary big declarebtn" data-action="declare" data-key="' + esc(p.key) + '"' + (why ? ' disabled' : '') + '>★ ' + esc(t().declareBtn(active.length)) + '</button>';
      if (unopposed && !why) h += '<p class="why">' + esc(t().declareHint) + '</p>';
      h += '<button class="btn ' + (redo || unopposed ? 'secondary' : 'primary') + ' big startbtn" data-action="startRound" data-key="' + esc(p.key) + '"' + (redo ? ' data-redo="1"' : '') + (why ? ' disabled' : '') + '>' +
        (redo ? esc(t().revote(secs)) : '▶ ' + esc(t().startRound(secs))) + '</button>' + (why ? '<p class="why">' + esc(why) + '</p>' : '');
    }
    return h + '</div>';
  }

  function membersTabHtml() {
    var st = S.staff, ov = st.ov;
    if (st.editing) return memberFormHtml(st.editing);
    var h = '<div class="card"><label for="q">' + esc(t().search) + '</label><input type="search" id="q" autocomplete="off" placeholder="' + esc(t().searchPh) + '" value="' + esc(st.query) + '">' +
      '<div id="found" style="margin-top:8px">' + foundHtml(st.found) + '</div>' +
      (can('members') ? '<button class="btn secondary" data-action="newMember" style="margin-top:10px">' + esc(t().addMember) + '</button>' : '') + '</div>';
    h += '<div class="card"><h3>' + esc(t().pendingTitle) + '</h3>' + (ov ? '<p class="hint">' + esc(t().counts(ov.counts)) + '</p>' : '') +
      (st.pending ? (st.pending.length ? foundHtml(st.pending) : '<p class="muted">' + esc(t().noPending) + '</p>') : spinner());
    var listed = (st.pending || []).filter(function (m) { return m.list === 'match'; }).length;
    if (listed && can('members')) h += '<button class="btn primary" data-action="approveListed" style="margin-top:10px">' + esc(t().approveListed(listed)) + '</button>';
    h += '</div>';
    if (ov && ov.locked.length) {
      h += '<div class="card"><h3>' + esc(t().lockedTitle) + '</h3><p class="hint">' + esc(t().lockedHelp) + '</p>' + ov.locked.map(function (m) {
        return '<div class="member"><span class="nm">' + esc(m.name) + '</span><button class="mini solid" data-action="unlock" data-id="' + esc(m.id) + '">' + esc(t().unlock) + '</button></div>';
      }).join('') + '</div>';
    }
    if (ov && (ov.rosterIssues.length || ov.positionIssues.length)) {
      var all = ov.positionIssues.concat(ov.rosterIssues);
      h += '<div class="card"><h3>' + esc(t().issuesTitle) + '</h3><ul class="issues">' + all.slice(0, 30).map(function (i) { return '<li>' + fill(t().issue[i.code] || i.code, i) + '</li>'; }).join('') + '</ul></div>';
    }
    h += '<div class="card"><a class="btn secondary" href="' + esc(siteUrl('?page=qr&for=registro')) + '" target="_blank" rel="noopener">' + esc(t().regLinkPoster) + '</a></div>';
    return h;
  }

  function foundHtml(list) {
    if (!list) return '';
    if (!list.length) return '<p class="muted">' + esc(t().noMatch) + '</p>';
    return list.map(function (m) {
      var b = '<span class="badge ' + (m.status === 'approved' ? 'b-ok' : m.status === 'pending' ? 'b-warn' : 'b-mut') + '">' + esc(t()['s' + m.status.charAt(0).toUpperCase() + m.status.slice(1)]) + '</span>' +
        '<span class="badge b-mut">' + esc(groupLabel(groupOf(m.gender, m.youth)) || '?') + '</span>' +
        (m.present ? '<span class="badge b-ok">' + esc(t().sPresent) + '</span>' : '') + (m.locked ? '<span class="badge b-bad">' + esc(t().sLocked) + '</span>' : '') +
        (m.list && m.list !== 'nolist' ? '<span class="badge ' + (m.list === 'match' ? 'b-ok' : 'b-warn') + '">' + esc({ match: t().onList, nomatch: t().notOnList, ambiguous: t().listAmbiguous, used: t().listUsed }[m.list] || '') + '</span>' : '');
      var a = '';
      if (can('members') && m.status !== 'approved') a += '<button class="mini solid" data-action="setStatus" data-id="' + esc(m.id) + '" data-status="approved">' + esc(t().approve) + '</button> ';
      if (can('members') && m.status !== 'inactive') a += '<button class="mini" data-action="setStatus" data-id="' + esc(m.id) + '" data-status="inactive">' + esc(t().deactivate) + '</button> ';
      if (can('members')) a += '<button class="mini" data-action="editMember" data-id="' + esc(m.id) + '">' + esc(t().edit) + '</button> ';
      if (m.locked) a += '<button class="mini solid" data-action="unlock" data-id="' + esc(m.id) + '">' + esc(t().unlock) + '</button>';
      return '<div class="member"><div><div class="nm">' + esc(m.name) + ' <span class="muted small">' + esc(m.id) + '</span></div>' +
        '<div class="small muted">' + esc(m.phone) + (m.address ? ' · ' + esc(m.address) : '') + '</div>' + b + '</div><div>' + a + '</div></div>';
    }).join('');
  }

  function memberFormHtml(e) {
    var g = groupOf(e.gender, e.youth), positions = (S.staff.data && S.staff.data.summary) || [];
    var runs = positions.filter(function (p) { return e.gender && allowed(p, g); }).map(function (p) {
      var on = (e.runFor || []).indexOf(p.key) >= 0;
      return '<button type="button" class="opt" role="checkbox" aria-checked="' + on + '" data-action="staffRun" data-key="' + esc(p.key) + '"><span class="box" aria-hidden="true"></span><span>' + esc(p.lista + ' · ' + posName(p)) + '</span></button>';
    }).join('');
    return '<div class="card"><h2>' + esc(e.id ? t().editMember : t().addMember) + (e.id ? ' <span class="muted small">' + esc(e.id) + '</span>' : '') + '</h2>' +
      '<div id="msg2" class="msg bad" role="alert"></div>' +
      field('en', t().fName, textInput('en', e.name, '', 'text', ' autocapitalize="words"')) +
      field('ep', t().fPhoneStaff, textInput('ep', e.phone, '', 'tel', ' inputmode="tel"')) +
      '<div class="field"><label>' + esc(t().fGender) + '</label>' + seg('egender', [['men', t().fMan], ['women', t().fWoman]], e.gender) + '</div>' +
      '<div class="field"><button type="button" class="opt" role="checkbox" aria-checked="' + !!e.youth + '" data-action="eyouth"><span class="box" aria-hidden="true"></span><span>' + esc(t().fYouth) + '</span></button></div>' +
      field('ea', t().fAddress, textInput('ea', e.address, '', 'text')) +
      '<div class="field"><label>' + esc(t().fStatus) + '</label>' + seg('estatus', [['approved', t().sApproved], ['pending', t().sPending], ['inactive', t().sInactive]], e.status || 'approved') + '</div>' +
      (runs ? '<div class="field"><label>' + esc(t().fRun) + '</label>' + runs + '</div>' : '') +
      '<div class="field"><label for="eo">' + esc(t().fNotes) + '</label><textarea class="note" id="eo">' + esc(e.notes || '') + '</textarea></div>' +
      '<button class="btn primary" data-action="saveMember" id="saveBtn">' + esc(t().save) + '</button>' +
      '<button class="btn secondary" data-action="cancelEdit">' + esc(t().cancel) + '</button></div>';
  }

  function resultsTabHtml() {
    var d = S.staff.data;
    var h = '<div class="card">' + summaryHtml(d.summary) + '<button class="btn secondary" data-action="copy" style="margin-top:12px">' + esc(t().copy) + '</button><div id="copyBox"></div>' +
      '<button class="btn primary" data-action="acta" style="margin-top:10px">' + esc(t().actaBtn) + '</button></div>';
    if (can('publish')) {
      var pub = S.staff.ov && S.staff.ov.finalPublic;
      h += '<div class="card">' + (pub ? '<div class="msg ok">' + esc(t().published) + '</div>' : '') +
        '<button class="btn ' + (pub ? 'secondary' : 'primary') + '" data-action="publishFinal" data-on="' + (pub ? '0' : '1') + '">' + esc(pub ? t().unpublish : t().publish) + '</button></div>';
    }
    if (can('final')) {
      h += '<div class="card"><details><summary>' + esc(t().resetTitle) + '</summary><p class="small" style="margin-top:8px">' + esc(t().resetBody) + '</p>' +
        '<div class="field"><input type="text" id="resetWord" autocomplete="off" autocapitalize="characters"></div>' +
        '<button class="btn danger" data-action="reset">' + esc(t().resetBtn) + '</button></details></div>';
    }
    return h;
  }

  function actaHtml() {
    var d = S.staff.data, m = d.meeting || {}, pr = d.present || { total: 0, men: 0, women: 0, youth: 0 };
    var h = '<div class="acta"><div class="acta-head"><img class="acta-logo" src="' + LOGO + '" alt=""><div><div class="acta-church">' + esc(cfg.church_name || '') + '</div>' +
      '<h1>' + esc(t().actaTitle) + '</h1><div>' + esc(S.lang === 'en' ? cfg.title_en : cfg.title_es) + '</div></div></div>' +
      '<table class="acta-meta"><tr><td>' + esc(t().actaOpened) + '</td><td>' + esc(m.openedAt || '–') + '</td></tr>' +
      '<tr><td>' + esc(t().actaClosed) + '</td><td>' + esc(m.closedAt || (m.open ? t().actaStillOpen : '–')) + '</td></tr>' +
      '<tr><td>' + esc(t().actaPresent) + '</td><td>' + pr.total + ' (' + presentSplit(pr) + ')</td></tr></table>';
    var lastList = '';
    d.summary.forEach(function (p) {
      if (p.lista !== lastList) { h += '<h2 class="acta-list">' + esc(p.lista) + '</h2>'; lastList = p.lista; }
      var st = p.state === 'done' ? t().actaElected + ': ' + (p.elected.length ? p.elected.join(', ') : '–') + (p.elected.length < p.seats ? ' · ' + t().unfilledSeat(p.seats - p.elected.length) : '') :
        p.state === 'tie' ? t().tieNeeds + ': ' + p.tied.join(', ') : p.state === 'empty' ? t().noVotes : t().actaNotVoted;
      h += '<div class="acta-pos"><div class="acta-pos-h"><b>' + esc(posName(p)) + '</b><span>' + esc(st) + '</span></div>';
      var L = p.last;
      if (L && L.manual) h += '<div class="acta-note">' + esc(L.declared ? t().actaDeclared(L.by || '') : t().actaManual(L.by || '')) + '</div>';
      else if (L) {
        h += '<table class="acta-t"><tr><th>' + esc(t().actaCand) + '</th><th>' + esc(t().actaVotesH) + '</th><th>%</th></tr>' +
          L.rows.map(function (r) { return '<tr' + (r.mark === 'top' ? ' class="win-row"' : '') + '><td>' + esc(r.name) + '</td><td>' + r.votes + '</td><td>' + r.pct + '%</td></tr>'; }).join('') + '</table>' +
          '<div class="acta-note">' + esc(t().actaVoters(L.voters)) + (L.tieOf ? ' · ' + esc(t().actaTie) : '') + (p.rounds > 1 ? ' · ' + esc(t().actaRounds(p.rounds)) : '') + '</div>';
      }
      h += '</div>';
    });
    var unfilled = d.summary.filter(function (p) { return p.state !== 'done' || p.elected.length < p.seats; });
    if (unfilled.length) h += '<p class="acta-unfilled"><b>' + esc(t().actaUnfilled(unfilled.length)) + '</b> ' + unfilled.map(function (p) { return esc(p.lista + ' · ' + posName(p)); }).join(', ') + '</p>';
    h += '<div class="acta-signs">' + [t().rolePastor, t().roleDirector, t().roleSecretary, t().roleTreasurer].map(function (r) {
      return '<div class="acta-sign"><div class="acta-line"></div>' + esc(r) + ' · ' + esc(t().actaSign) + '</div>';
    }).join('') + '</div><div class="acta-foot">' + esc(t().actaGenerated) + ' ' + esc(new Date().toLocaleString(S.lang === 'en' ? 'en-US' : 'es-US')) + '</div></div>';
    return h;
  }

  // The church screen (laptop on the TV): a wide layout of its own. Names on the left, numbered like
  // on the phones; the countdown in the bottom-right corner; the winner big. Never any vote counts.
  function projectorHtml() {
    var d = S.staff.data || {}, m = d.meeting, live = S.live || d.live || {}, r = live.round, now = serverNow();
    var sum = d.summary || [], idx = r ? sum.map(function (p) { return p.key; }).indexOf(r.posKey) : -1;
    var title = S.lang === 'en' ? cfg.title_en : cfg.title_es;
    var state = !m || !m.open ? 'closed' : !r ? 'welcome' :
      r.status === 'open' && r.kind === 'nominate' && r.endsAt + 3000 > now ? 'proposals' :
      r.status === 'closed' && r.kind === 'nominate' ? 'nominees' :
      r.status === 'open' && r.kind !== 'nominate' ? 'vote' :
      r.status === 'closed' && live.show && live.show.id === r.id ? 'winner' : 'welcome';
    var head = '<header class="tv-head"><img class="plogo" src="' + LOGO + '" alt=""><div class="tv-brand"><div class="tv-church">' + esc(cfg.church_name || 'ICP Clermont') + '</div>' +
      '<div class="tv-title">' + esc(title) + '</div></div>' +
      (idx >= 0 && state !== 'welcome' ? '<div class="tv-prog">' + esc(t().tvProgress(idx + 1, sum.length)) + '</div>' : '<div class="tv-prog"></div>') +
      (m && m.open && state !== 'welcome' ? '<div class="tv-roomsm"><span>' + esc(t().roomCode) + '</span><b>' + esc(m.code) + '</b></div>' : '') + '</header>';
    var posHead = function (rr, sub) {
      return '<div class="tv-kicker">' + esc(rr.lista) + ' · ' + esc(whoLabel(rr.who)) + '</div><div class="tv-pos' + (posName(rr).length > 16 ? ' long' : '') + '">' + esc(posName(rr)) + '</div>' +
        (sub ? '<div class="tv-sub">' + esc(sub) + '</div>' : '');
    };
    var names = function (list) {
      var c = list.length, cls = c <= 4 ? '' : c <= 8 ? ' two' : c <= 12 ? ' two many' : ' three many';   // always fits the TV, never scrolls
      return '<ol class="tv-names' + cls + '">' + list.map(function (n, i) {
        return '<li><span class="tv-num">' + (i + 1) + '</span><span class="tv-nm">' + esc(n) + '</span></li>';
      }).join('') + '</ol>';
    };
    var timer = function () {
      return '<div class="tv-timer" id="tvTimer"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="tv-ring-bg" cx="60" cy="60" r="52"></circle>' +
        '<circle class="tv-ring" id="cdRing" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0"></circle></svg>' +
        '<div class="tv-clock"><div class="cd-num" id="cdNum">–</div><div class="tv-secs">' + esc(t().tvSeconds) + '</div></div>' +
        '<div class="tv-over">' + esc(t().tvCounting) + '</div></div>';
    };
    var h = '<div class="proj tv tv-' + state + '">' + head + '<main class="tv-body">';
    if (state === 'vote') {
      h += '<section class="tv-left">' + posHead(r, t().tvVoteFor(r.seats)) + names(r.candidates) + '</section>' + timer();
    } else if (state === 'proposals') {
      h += '<section class="tv-left">' + posHead(r, t().propOpen) + '<p class="tv-note">' + esc(t().propOnScreen) + '</p></section>' + timer();
    } else if (state === 'nominees') {
      var nl = live.nominees || [];
      h += '<section class="tv-left">' + posHead(r, t().propClosedTitle) + (nl.length ? names(nl) : '<p class="tv-note">' + esc(t().propNone) + '</p>') + '</section>' +
        '<aside class="tv-side"><div class="tv-wait"><div class="tv-hour" aria-hidden="true">⏳</div>' + esc(t().tvNext) + '</div></aside>';
    } else if (state === 'winner') {
      h += '<section class="tv-center">' + winnerHtml(live.show, true) + '</section>';
    } else if (state === 'welcome') {
      h += '<section class="tv-left"><div class="tv-hello">' + esc(t().tvWelcome) + '</div><ol class="tv-steps"><li>' + esc(t().tvStep1) + '</li><li>' + esc(t().tvStep2) + '</li><li>' + esc(t().tvStep3) + '</li></ol>' +
        (cfg.nominations_on_phone ? '<p class="tv-note">' + esc(t().projNoms) + '</p>' : '') +
        '<p class="tv-small">' + esc(t().noOpen) + '</p>' +
        (r && r.status !== 'open' ? '<p class="tv-small">' + esc(t().closedRound(r.lista + ' · ' + posName(r))) + '</p>' : '') + '</section>' +
        '<aside class="tv-side tv-join"><div class="pq">' + qrSvg(siteUrl('')) + '</div><div class="tv-scan">' + esc(t().scan) + '</div>' +
        '<div class="tv-codelabel">' + esc(t().roomCode) + '</div><div class="roomcode">' + esc(m.code) + '</div></aside>';
    } else {
      h += '<section class="tv-center tv-soon"><img class="tv-biglogo" src="' + LOGO + '" alt=""><h1>' + esc(title) + '</h1><p class="tv-note">' + esc(t().tvSoon) + '</p></section>';
    }
    return h + '</main></div><button class="mini proj-sound noprint" data-action="sound">' + esc(soundIsOn() ? t().soundOn : t().soundOff) + '</button>' +
      '<button class="mini proj-exit noprint" data-action="exitProjector">' + esc(t().exitProjector) + '</button>';
  }

  /* ================================================================ */
  /* After-render hooks                                               */
  /* ================================================================ */
  function digitsOnly(id, max) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', function () { el.value = el.value.replace(/\D/g, '').slice(0, max); });
    el.addEventListener('paste', function (e) {
      var d = ((e.clipboardData || window.clipboardData).getData('text') || '').replace(/\D/g, '');
      if (d.length > max) { e.preventDefault(); el.value = d.slice(-max); }
    });
  }
  var AFTER = {
    regLookup: function () {
      digitsOnly('dg', 4);
      $('lookForm').addEventListener('submit', function (e) { e.preventDefault(); regLookup(); });
    },
    regForm: function () { bindRegForm(false); },
    regUpdate: function () { bindRegForm(true); },
    signin: function () {
      digitsOnly('dg', 4); digitsOnly('rc', 4);
      ['nm', 'dg', 'rc'].forEach(function (id) { $(id).addEventListener('input', function () { S.sign[{ nm: 'name', dg: 'digits', rc: 'room' }[id]] = $(id).value; }); });
      $('signForm').addEventListener('submit', function (e) { e.preventDefault(); voterSignIn(); });
      if (S.flash) { setMsg(S.flash); S.flash = null; }
    },
    door: function () { timers.door = setTimeout(doorPoll, 2500); },
    addSpouse: function () {
      digitsOnly('xd', 4);
      ['xn', 'xd'].forEach(function (id) { $(id).addEventListener('input', function () { S.sign2[id === 'xn' ? 'name' : 'digits'] = $(id).value; }); });
      $('spouseForm').addEventListener('submit', function (e) { e.preventDefault(); spouseSignIn(); });
      schedulePoll(2500);
    },
    wait: function () {
      tickCountdown(); timers.tick = setInterval(tickCountdown, 250); schedulePoll(2500); reveal(S.live && S.live.show, false);
      if (S.voter.extraWait) timers.spouse = setTimeout(spousePoll, 3000);
      if (S.flash) { var f = S.flash; S.flash = null; setTimeout(function () { alertLine(f); }, 0); }
      if (cfg.nominations_on_phone && !S.nom && !S.nomLoading && S.live && S.live.open) {   // signed in earlier (page reopened): load the nominations card
        S.nomLoading = true;
        call('voterNominationInfo', S.voter.token).then(function (res) { S.nomLoading = false; if (res.ok) { S.nom = nomLoaded(res); if (S.screen === 'wait' && (openNoms().length || incItems().length)) { stopTimers(); render(); } } });
      }
    },
    noms: function () { schedulePoll(2500); },
    pick: function () {
      var q = $('nomSearch');
      q.addEventListener('input', function () { $('nomList').innerHTML = nomListHtml(q.value); });
      schedulePoll(2500);
    },
    nominate: function () {
      $('propForm').addEventListener('submit', function (e) { e.preventDefault(); sendNomination(); });
      timers.tick = setInterval(function () { if (tickCountdown() <= 0) { decideVoter(); } }, 250);
      tickCountdown();
      schedulePoll(4000);
    },
    round: function () {
      if (S.voter.extraWait) timers.spouse = setTimeout(spousePoll, 3000);
      timers.tick = setInterval(function () {
        if (tickCountdown() <= 0) { decideVoter(); }
      }, 250);
      tickCountdown();
      schedulePoll(4000);
    },
    closed: function () { schedulePublic(); },
    staffPin: function () {
      $('pinForm').addEventListener('submit', function (e) { e.preventDefault(); staffSignIn(); });
      setTimeout(function () { var p = $('pin'); if (p) p.focus(); }, 50);
      if (S.flash) { setMsg(S.flash); S.flash = null; }
    },
    staff: function () {
      if (S.staff.projector) reveal(S.live && S.live.show, true);
      if (S.staff.flash) { setMsg(S.staff.flash.text, S.staff.flash.kind); S.staff.flash = null; }
      var an = $('addName');
      if (an) an.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); document.querySelector('[data-action=addCand]').click(); } });
      var q = $('q');
      if (q) {
        var deb;
        q.addEventListener('input', function () { S.staff.query = q.value; clearTimeout(deb); deb = setTimeout(findMembers, 300); });
      }
      if (S.staff.tab === 'live' || S.staff.projector) {
        tickCountdown();
        timers.tick = setInterval(staffTick, 250);
        scheduleStaff();
      }
    }
  };

  function bindRegForm(update) {
    var f = S.reg.form;
    digitsOnly('rd', 4); if ($('pd')) digitsOnly('pd', 4);
    [['rf', 'first'], ['rl', 'last'], ['rd', 'digits'], ['pf', 'pfirst'], ['pl', 'plast'], ['pd', 'pdigits']].forEach(function (x) {
      var el = $(x[0]); if (el) el.addEventListener('input', function () { f[x[1]] = el.value; });
    });
    $('regForm').addEventListener('submit', function (e) { e.preventDefault(); regSubmit(update); });
  }

  /* ================================================================ */
  /* Registration flow                                                */
  /* ================================================================ */
  function startRegister() {
    call('getRegisterInfo').then(function (res) {
      if (!res.ok) return go('error');
      cfg = res.config; S.reg.positions = res.positions;
      go('regHome');
    });
  }
  function regLookup() {
    var name = $('nm').value.trim(), digits = $('dg').value.trim();
    S.sign.name = name; S.sign.digits = digits;
    busyBtn('lookBtn', t().checking);
    call('memberLookup', name, digits).then(function (res) {
      busyBtn('lookBtn');
      if (!res.ok) return setMsg(errText(res.code));
      S.reg.token = res.token; S.reg.member = res.member;
      S.reg.form = Object.assign(blankForm(), { first: res.member.first, last: res.member.last });
      go('regUpdate');
    });
  }
  function regSubmit(update) {
    var f = S.reg.form;
    var payload = { first: f.first, last: f.last, last4: f.digits };
    if (!update && f.partner) payload.partner = { first: f.pfirst, last: f.plast, last4: f.psame ? f.digits : f.pdigits };
    busyBtn('regBtn', t().sending);
    var p = update ? call('memberUpdate', S.reg.token, payload) : call('publicRegister', payload);
    p.then(function (res) {
      busyBtn('regBtn');
      if (!res.ok) { if (res.code === 'sessionExpired') { S.flash = errText(res.code); return go('regLookup'); } return setMsg((res.partner ? t().partnerErr : '') + errText(res.code)); }
      S.reg.result = { update: update, needsApproval: !!res.needsApproval, approved: !!res.approved, people: res.people || null };
      S.reg.form = blankForm();
      S.reg.token = null; S.sign = { name: '', digits: '', group: '', room: '' };
      go('regDone');
    });
  }

  /* ================================================================ */
  /* Voting flow                                                      */
  /* ================================================================ */
  function startVote() {
    if (S.voter && S.voter.token) { go('loading'); return pollLive(); }
    if (S.door && S.door.ticket) return go('door');
    call('getPublicState').then(function (res) {
      if (S.screen === 'staff' || S.screen === 'staffPin') return;
      if (!res.ok) return go('error');
      cfg = res.config; S.summary = res.summary || null;
      if (!res.meetingOpen && S.screen === 'closed') { stopTimers(); render(); return; }   // refresh in place, keep scroll
      if (res.meetingOpen && S.screen === 'signin') return;
      go(res.meetingOpen ? 'signin' : 'closed');
    });
  }
  function schedulePublic() { clearTimeout(timers.pub); timers.pub = setTimeout(startVote, 15000 + Math.random() * 10000); }
  function schedulePoll(ms) { clearTimeout(timers.poll); timers.poll = setTimeout(pollLive, ms + Math.random() * 1000); }

  function pollLive() {
    return call('liveState').then(function (res) {
      if (S.screen === 'staff' || S.screen === 'staffPin') return;
      if (!res.ok) { schedulePoll(4000); return; }
      S.offset = res.now - Date.now();
      S.live = res.live;
      decideVoter();
    });
  }

  function decideVoter() {
    if (!S.voter) return startVote();
    var live = S.live;
    if (!live || live.meetingId !== S.voter.meetingId) { forgetVoter(); return startVote(); }
    var idOf = function (v) { return String((v && v.token) || '').split('.')[1]; };
    var gone = function (v) { var x = idOf(v); return !!(v && live.kicked && x && live.kicked.indexOf(x) >= 0); };
    if (gone(S.voter.extra)) { S.voter.extra = null; store.set('cv.voter', JSON.stringify(S.voter), true); }
    if (gone(S.voter)) {
      if (!S.voter.extra) { forgetVoter(); S.flash = t().err.removed; return startVote(); }
      S.voter = Object.assign(S.voter.extra, { meetingId: S.voter.meetingId, room: S.voter.room });   // the spouse keeps voting on this phone
      store.set('cv.voter', JSON.stringify(S.voter), true);
    }
    var r = live.round;
    var screen = 'wait';
    if (r && r.status === 'open' && serverNow() < r.endsAt && votersFor(r).length) screen = r.kind === 'nominate' ? 'nominate' : 'round';
    if (S.screen === 'addSpouse' && screen === 'wait') { schedulePoll(2500); return; }   // typing the spouse's name: do not redraw
    var sig = screen + '|' + (r ? r.id + r.status + r.endsAt : '') + '|' + (live.show ? live.show.id : '') + '|' + live.open + '|' + (live.nominees ? live.nominees.join(',') : '');
    var nextPoll = live.open === false ? 15000 : (screen === 'round' ? 4000 : 2500);
    if (S.nom && incItems().length && !S.nomLoading) {   // a leader confirmed an incumbent: refresh this phone's answer
      var incAt = live.incAt || 0, firstSeen = S.nomIncAt === undefined;
      var changed = !firstSeen && incAt !== S.nomIncAt;
      S.nomIncAt = incAt;
      if (changed) {
        S.nomLoading = true;
        call('voterNominationInfo', S.voter.token).then(function (res) {
          S.nomLoading = false;
          if (res.ok) { S.nom = nomLoaded(res); if (S.screen === 'wait' || S.screen === 'noms') { S.sig = null; stopTimers(); render(); } }
        });
      }
    }
    if (screen === 'wait' && live.open !== false && (S.screen === 'noms' || S.screen === 'pick')) {
      var ns = (live.nomClosed || []).join(',');
      if (S.screen === 'noms' && S.nomSig !== undefined && ns !== S.nomSig) { S.nomSig = ns; stopTimers(); render(); return; }   // a position just closed: drop it from the list
      S.nomSig = ns; schedulePoll(nextPoll); return;
    }
    if (screen === 'wait' && S.nomAuto && live.open !== false) { S.nomAuto = false; return showNoms(true); }
    if (screen === S.screen && sig === S.sig) { schedulePoll(nextPoll); return; }
    if ((screen === 'round' || screen === 'nominate') && S.screen === screen && S.curRound === r.id) {
      S.sig = sig; schedulePoll(nextPoll); return;   // only the end time changed (+15 s): keep the screen and the choices
    }
    S.curRound = (screen === 'round' || screen === 'nominate') ? r.id : null;
    stopTimers(); S.screen = screen; render(); S.sig = sig;
  }

  function voterSignIn() {
    var s = S.sign;
    s.name = $('nm').value.trim(); s.digits = $('dg').value; s.room = $('rc').value;
    if (!s.group) return setMsg(t().fGroup + '…');
    busyBtn('signBtn', t().checking);
    call('voterSignIn', s.name, s.digits, s.group, s.room).then(function (res) {
      busyBtn('signBtn');
      if (!res.ok) { if (res.code === 'notOpen') return startVote(); return setMsg(errText(res.code)); }
      if (res.waiting) {   // a leader has to let this person in
        S.door = { ticket: res.ticket, name: res.voterName, room: s.room };
        store.set('cv.door', JSON.stringify(S.door), true);
        return go('door');
      }
      becomeVoter(res, s.room);
    });
  }
  function becomeVoter(res, room) {
    S.voter = { token: res.token, name: res.voterName, group: res.group, meetingId: res.token.split('.')[0], picks: {}, sent: {}, room: room };
    S.nom = null; S.nomAuto = !!cfg.nominations_on_phone;   // right after signing in: the nominations screen
    store.set('cv.voter', JSON.stringify(S.voter), true);
    S.door = null; store.del('cv.door', true);
    S.sign = { name: '', digits: '', group: '', room: '' };
    go('loading'); pollLive();
  }
  // Waiting at the door: ask every few seconds whether a leader said yes.
  function doorPoll() {
    var d = S.door;
    if (!d) return;
    call('voterCheckinPoll', d.ticket).then(function (res) {
      if (S.screen !== 'door' || S.door !== d) return;
      if (res.ok && res.token) return becomeVoter(res, d.room);
      if (res.ok) { timers.door = setTimeout(doorPoll, 3000); return; }
      if (res.code === 'network' || res.code === 'busy') { timers.door = setTimeout(doorPoll, 4000); return; }
      S.door = null; store.del('cv.door', true);
      S.flash = errText(res.code); go('loading'); startVote();
    });
  }
  // A husband or wife on the same phone: their own sign-in, kept next to the first one.
  function spouseSignIn() {
    var s2 = S.sign2, V = S.voter;
    s2.name = $('xn').value.trim(); s2.digits = $('xd').value;
    if (!s2.group) return setMsg(t().fGroup + '…');
    busyBtn('spouseBtn', t().checking);
    call('voterSignIn', s2.name, s2.digits, s2.group, V.room || '').then(function (res) {
      busyBtn('spouseBtn');
      if (!res.ok) return setMsg(errText(res.code));
      if (res.token && res.token.split('.')[1] === String(V.token).split('.')[1]) return setMsg(errText('samePerson'));
      if (res.waiting) V.extraWait = { ticket: res.ticket, name: res.voterName };
      else V.extra = { token: res.token, name: res.voterName, group: res.group, picks: {}, sent: {} };
      store.set('cv.voter', JSON.stringify(V), true);
      go('loading'); pollLive();
    });
  }
  function spousePoll() {
    var V = S.voter, w = V && V.extraWait;
    if (!w) return;
    call('voterCheckinPoll', w.ticket).then(function (res) {
      if (!S.voter || S.voter.extraWait !== w) return;
      if (res.ok && res.token) { V.extra = { token: res.token, name: res.voterName, group: res.group, picks: {}, sent: {} }; V.extraWait = null; }
      else if (res.ok || res.code === 'network' || res.code === 'busy') { timers.spouse = setTimeout(spousePoll, 3000); return; }
      else { V.extraWait = null; S.flash = errText(res.code); }
      store.set('cv.voter', JSON.stringify(V), true);
      if (S.screen === 'wait' || S.screen === 'round') { S.sig = null; stopTimers(); render(); }
    });
  }
  function forgetVoter() { S.voter = null; S.nom = null; S.nomAuto = false; store.del('cv.voter', true); S.door = null; store.del('cv.door', true); }

  function voterAt(i) { return +i ? S.voter.extra : S.voter; }
  function pick(el) {
    var r = S.live.round, j = +el.getAttribute('data-c'), i = +el.getAttribute('data-v') || 0, sfx = i ? '1' : '', V = voterAt(i);
    if (!V) return;
    var sel = (V.picks[r.id] = V.picks[r.id] || []);
    var at = sel.indexOf(j), limit = $('limit' + sfx);
    limit.hidden = true;
    if (at >= 0) sel.splice(at, 1);
    else if (r.seats === 1) { sel.length = 0; sel.push(j); }
    else if (sel.length < r.seats) sel.push(j);
    else { limit.textContent = t().maxReached(r.seats); limit.hidden = false; return; }
    document.querySelectorAll('.opt[data-c][data-v="' + i + '"]').forEach(function (b) { b.setAttribute('aria-checked', String(sel.indexOf(+b.getAttribute('data-c')) >= 0)); });
    var sent = V.sent[r.id];
    if (sent) {   // already voted: say clearly whether the new choice is saved yet
      var same = sent.length === sel.length && sent.every(function (x) { return sel.indexOf(x) >= 0; });
      if ($('sentOk' + sfx)) $('sentOk' + sfx).hidden = !same;
      if ($('sentChanged' + sfx)) $('sentChanged' + sfx).hidden = same;
    }
  }
  /* ---------------- phone nominations ---------------- */
  function foldTxt(x) { return String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function openNoms() {
    if (!S.nom || !S.nom.on) return [];
    var closed = (S.live && S.live.nomClosed) || [];
    return S.nom.positions.filter(function (p) { return closed.indexOf(p.key) < 0; });
  }
  function nomLoaded(res) {   // what the server already has was sent: it cannot be changed
    res.sent = {};
    Object.keys(res.mine || {}).forEach(function (k) { if (res.mine[k]) res.sent[k] = true; });
    return res;
  }
  function incItems() { return (S.nom && S.nom.incumbent) || []; }
  function incumbentCardHtml() {
    var items = incItems();
    if (!items.length) return '';
    return '<div class="card inccard"><h3>' + esc(t().incTitle) + '</h3>' + items.map(function (it) {
      var h = '<div class="incitem"><span class="listbadge">' + esc(it.lista) + '</span><div class="nomrow-pos">' + esc(posName(it)) + '</div>';
      if (it.state === 'active') return h + '<p class="ok-text">' + esc(t().incConfStay) + '</p></div>';
      if (it.state === 'withdrawn') return h + '<p class="muted">' + esc(t().incConfLeave) + '</p></div>';
      if (it.answer && !it.editing) return h + '<p class="ok-text">' + esc(it.answer === 'stay' ? t().incAnsStay : t().incAnsLeave) + '</p>' +
        '<button class="btn linkbtn" data-action="incChange" data-id="' + esc(it.id) + '">' + esc(t().incChange) + '</button></div>';
      return h + '<p>' + esc(t().incAsk) + '</p><div class="row"><button class="btn primary" data-action="incAns" data-id="' + esc(it.id) + '" data-val="stay">' + esc(t().incStay) + '</button>' +
        '<button class="btn secondary" data-action="incAns" data-id="' + esc(it.id) + '" data-val="leave">' + esc(t().incLeave) + '</button></div></div>';
    }).join('') + '</div>';
  }
  function nomPosition(key) { return S.nom ? S.nom.positions.filter(function (p) { return p.key === key; })[0] : null; }
  function nomEligible(x, p) {
    if (x.e && (x.e.indexOf('*') >= 0 || x.e.indexOf(p.lista) >= 0)) return false;   // already elected in this list
    if (p.no && p.no.indexOf(x.n) >= 0) return false;   // the incumbent said no to running again
    if (p.who === 'all') return true;
    if (p.who === 'youth') return x.y !== false;
    if (x.y === true) return false;
    if (p.who === 'men') return x.g !== 'women';
    if (p.who === 'women') return x.g !== 'men';
    return true;
  }
  function nomListHtml(q) {
    var p = nomPosition(S.nomPick); if (!p) return '';
    var words = foldTxt(q).split(/\s+/).filter(Boolean), cur = S.nom.mine[p.key], out = [];
    S.nom.pool.forEach(function (x, i) {
      if (out.length >= 80 || !nomEligible(x, p)) return;
      var f = foldTxt(x.n);
      if (words.every(function (w) { return f.indexOf(w) >= 0; })) out.push('<button class="nomopt' + (x.n === cur ? ' on' : '') + '" data-action="nomSet" data-i="' + i + '">' + esc(x.n) + '</button>');
    });
    return out.length ? out.join('') : '<p class="muted">' + esc(t().nomNoMatch) + '</p>';
  }
  function showNoms(auto) {
    var go2 = function () {
      if (!openNoms().length && !incItems().length) { if (!auto) setMsg(t().nomNoneOpen); else { S.sig = null; decideVoter(); } return; }
      stopTimers(); S.screen = 'noms'; render(); window.scrollTo(0, 0);
    };
    if (S.nom) return go2();
    call('voterNominationInfo', S.voter.token).then(function (res) {
      if (res.ok) S.nom = nomLoaded(res);
      if (!res.ok || (!res.on && !(res.incumbent || []).length)) { S.sig = null; return decideVoter(); }
      go2();
    });
  }
  function saveNoms(onlyKey) {
    var attempt = 0, sentMine = {};
    sentMine[onlyKey] = S.nom.mine[onlyKey];   // one nomination at a time; once sent it cannot change
    var once = function () {
      attempt++;
      return call('voterSaveNominations', S.voter.token, sentMine).then(function (res) {
        var box = $('nomMsg');
        if (res.ok) {
          S.nom.sent = {}; Object.keys(res.mine || {}).forEach(function (k) { S.nom.sent[k] = true; });
          S.nom.mine = Object.assign({}, S.nom.mine, res.mine || {});
          if (S.screen === 'noms') { stopTimers(); render(); box = $('nomMsg'); }
          if (box) { box.className = 'msg ok'; box.textContent = t().nomSaved; }
          return;
        }
        if ((res.code === 'network' || res.code === 'busy') && attempt < 5) return new Promise(function (ok) { setTimeout(ok, 300 + Math.random() * 600); }).then(once);
        if (res.code === 'removed' || res.code === 'sessionExpired') { forgetVoter(); S.flash = errText(res.code); return startVote(); }
        if (box) { box.className = 'msg bad'; box.textContent = t().nomSaveFail; }
      });
    };
    once();
  }

  function sendNomination() {
    var r = S.live.round, name = ($('propName') || {}).value || '';
    if (name.replace(/\s/g, '').length < 3) return setMsg(t().err.needName);
    busyBtn('propBtn', t().sending);
    var attempt = 0;
    var once = function () {
      attempt++;
      return call('voterNominate', S.voter.token, r.id, name).then(function (res) {
        if (res.ok) {
          S.voter.noms = S.voter.noms || {}; S.voter.noms[r.id] = res.name || name;
          store.set('cv.voter', JSON.stringify(S.voter), true);
          if (S.screen === 'nominate') { stopTimers(); render(); }
          return;
        }
        if ((res.code === 'network' || res.code === 'busy') && attempt < 12 && serverNow() < r.endsAt) return new Promise(function (ok) { setTimeout(ok, 250 + Math.random() * 450); }).then(once);
        busyBtn('propBtn');
        if (res.code === 'removed') { forgetVoter(); S.flash = errText(res.code); return startVote(); }
        if (res.code === 'sessionExpired') { forgetVoter(); S.flash = errText(res.code); return startVote(); }
        setMsg(errText(res.code));
      });
    };
    once();
  }
  // Proposed names, for members and the church screen (never how many people proposed each one).
  function nomineesHtml(list, proj) {
    var r = (S.live && S.live.round) || {};
    return '<div class="card nominees' + (proj ? ' proj-noms' : '') + '"><span class="listbadge">' + esc(r.lista || '') + '</span><div class="win-pos">' + esc(posName(r)) + '</div>' +
      '<h2>' + esc(t().propClosedTitle) + '</h2>' +
      (list.length ? '<ol class="namelist">' + list.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ol><p class="muted center">' + esc(t().propClosedBody) + '</p>'
        : '<p class="muted">' + esc(t().propNone) + '</p>') + '</div>';
  }
  function sendVote(el) {
    var i = +(el && el.getAttribute('data-v')) || 0, sfx = i ? '1' : '', V = voterAt(i);
    var r = S.live.round, sel = (V && V.picks[r.id]) || [];
    if (!V) return;
    if (!sel.length) return setMsg(t().pickFirst, 'bad', 'msg' + sfx);
    busyBtn('voteBtn' + sfx, t().sending);
    var attempt = 0;
    var once = function () {
      attempt++;
      return call('voterVote', V.token, r.id, sel.slice()).then(function (res) {
        if (res.ok) {
          V.sent[r.id] = sel.slice();
          store.set('cv.voter', JSON.stringify(S.voter), true);
          if (S.screen === 'round') { stopTimers(); render(); }
          return;
        }
        if ((res.code === 'network' || res.code === 'busy') && attempt < 12 && serverNow() < r.endsAt) return new Promise(function (ok) { setTimeout(ok, 250 + Math.random() * 450); }).then(once);
        busyBtn('voteBtn' + sfx);
        if ((res.code === 'removed' || res.code === 'sessionExpired') && i) { S.voter.extra = null; store.set('cv.voter', JSON.stringify(S.voter), true); stopTimers(); render(); return; }
        if (res.code === 'removed') { forgetVoter(); S.flash = errText(res.code); return startVote(); }
        if (res.code === 'sessionExpired') { forgetVoter(); S.flash = errText(res.code); return startVote(); }
        setMsg(errText(res.code), 'bad', 'msg' + sfx);
      });
    };
    once();
  }

  /* ================================================================ */
  /* Staff flow                                                       */
  /* ================================================================ */
  function staffSignIn() {
    var pin = $('pin').value;
    busyBtn('pinBtn', t().checking);
    call('staffSignIn', pin).then(function (res) {
      busyBtn('pinBtn');
      if (!res.ok) { $('pin').value = ''; return setMsg(errText(res.code)); }
      var st = S.staff;
      st.token = res.token; st.role = res.role; st.who = res.who; st.can = res.can; st.tab = 'live'; st.data = null;
      store.set('cv.staff', res.token, true); store.set('cv.role', res.role, true); store.set('cv.who', res.who, true); store.set('cv.can', JSON.stringify(res.can), true);
      openStaff();
    });
  }
  function openStaff() { go('staff'); loadStaffLive(); loadOverview(); }
  function staffExpired() {
    ['cv.staff', 'cv.role', 'cv.who', 'cv.can'].forEach(function (k) { store.del(k, true); });
    S.staff.token = null; S.staff.projector = false;
    S.flash = errText('staffExpired');
    go('staffPin');
  }
  function staffSignOutNow() {
    var st = S.staff;
    call('staffSignOut', st.token);
    ['cv.staff', 'cv.role', 'cv.who', 'cv.can'].forEach(function (k) { store.del(k, true); });
    S.staff = { token: null, role: null, can: [], tab: 'live', ov: null, data: null, pos: null, cands: null, found: null, pending: null, query: '', editing: null, projector: false };
    go('loading'); startVote();
  }
  function staffFail(res) {
    if (res.code === 'staffExpired') { staffExpired(); return true; }
    setMsg(res.code === 'alreadyElected' && res.takenBy ? t().takenAt(posName(res.takenBy)) : errText(res.code));
    return false;
  }

  function scheduleStaff() {
    clearTimeout(timers.staff);
    var d = S.staff.data, r = d && d.live && d.live.round;
    var running = r && r.status === 'open';
    var door = d && d.checkins && d.checkins.length;
    timers.staff = setTimeout(S.staff.projector ? projectorPoll : loadStaffLive, running ? 2000 : (door ? 3000 : 5000));
  }

  function staffSig() {
    var d = S.staff.data;
    if (!d) return '';
    var r = d.live && d.live.round;
    return [S.staff.tab, d.meeting && d.meeting.open, d.meeting && d.meeting.code, r ? r.id + r.status + r.endsAt : '', d.live && d.live.show ? d.live.show.id : '',
      JSON.stringify(d.summary.map(function (p) { return p.state + p.rounds; })), S.staff.pos, S.staff.cands ? S.staff.cands.length : -1,
      S.staff.pos ? !!((d.nominations || {})[S.staff.pos] || {}).people : '', S.staff.pos ? '' : Object.keys(d.nominations || {}).map(function (k) { return k + d.nominations[k].people; }).join(','),
      S.staff.pos ? '' : JSON.stringify(d.cands || null), (d.checkins || []).map(function (c) { return c.ticket; }).join(',')].join('|');
  }

  function loadStaffLive() {
    return call('staffLive', S.staff.token).then(function (res) {
      if (S.screen !== 'staff') return;
      if (!res.ok) { if (res.code === 'staffExpired') return staffExpired(); scheduleStaff(); return; }
      S.offset = res.now - Date.now();
      S.staff.can = res.can; S.staff.role = res.role;
      var before = staffSig(), hadData = !!S.staff.data;
      if (!res.cands && S.staff.data && S.staff.data.cands) res.cands = S.staff.data.cands;   // not sent while a vote runs
      S.staff.data = res;
      if (S.staff.editing && !hadData) { keepEdit(); return; }
      S.live = res.live;
      if (S.staff.tab === 'live' || S.staff.tab === 'results') {
        if (staffSig() !== before && !(document.activeElement && /^(addName|resetWord)$/.test(document.activeElement.id))) { stopTimers(); render(); return; }
        var vr = $('votesRecv'); if (vr) vr.textContent = res.votesReceived;
        var pt = $('presTotal'); if (pt) { pt.textContent = res.present.total; $('presSplit').innerHTML = presentSplit(res.present); }
        var npp = $('nomPeople');
        if (npp && S.staff.pos) { var nd = (res.nominations || {})[S.staff.pos] || { people: 0, top: [] }; npp.textContent = nd.people; $('nomPeopleLbl').textContent = t().nomPeople(nd.people); $('nomTop').innerHTML = nomTopHtml(nd); }
      }
      if (S.staff.presentOpen && S.staff.present && S.staff.present.present.length !== res.present.total) loadPresent();
      scheduleStaff();
      refreshCands();   // proposed names arrive when time is up, and other leaders may answer them
    });
  }

  function projectorPoll() {
    // The projector reads the shared cache every 2 s, and the room code every 20 s.
    var now = Date.now();
    var needFull = !S.staff.projLast || now - S.staff.projLast > 20000;
    var p = needFull ? call('staffLive', S.staff.token) : call('liveState');
    p.then(function (res) {
      if (!S.staff.projector || S.screen !== 'staff') return;
      if (res.ok) {
        S.offset = res.now - Date.now();
        var before = projSig();
        if (needFull) { S.staff.data = res; S.staff.projLast = now; }
        else if (res.live && (res.live.codeAt || 0) !== (((S.staff.data || {}).live || {}).codeAt || 0)) S.staff.projLast = 0;   // new room code: fetch it on the next poll
        S.live = res.live;
        if (projSig() !== before) { stopTimers(); render(); return; }   // redraw only when what is on screen changed
      } else if (res.code === 'staffExpired') return staffExpired();
      clearTimeout(timers.staff);
      timers.staff = setTimeout(projectorPoll, 2000);
    });
  }
  function projSig() {
    var l = S.live || {}, r = l.round, m = (S.staff.data || {}).meeting;
    return (r ? r.id + r.status + r.endsAt : '') + '|' + (l.show ? l.show.id : '') + '|' + (l.nominees ? l.nominees.join(',') : '') + '|' + (m ? m.open + ':' + m.code : '') + '|' + S.lang;
  }

  function staffTick() {
    var left = tickCountdown();
    var d = S.staff.data, r = d && d.live && d.live.round;
    if (!S.staff.projector && r && r.status === 'open' && serverNow() > r.endsAt + 1500 && !S.staff.closing && can('rounds')) {
      S.staff.closing = true;
      call('staffCloseRound', S.staff.token).then(function (res) {
        S.staff.closing = false;
        if (res.ok && res.result) S.staff.lastResult = res.result;
        loadStaffLive();
      });
    }
    if (S.staff.projector && r && r.status === 'open' && left <= 0 && !S.staff.projRefreshed) { S.staff.projRefreshed = true; setTimeout(function () { S.staff.projRefreshed = false; }, 3000); }
  }

  function loadOverview() {
    return call('staffOverview', S.staff.token).then(function (res) {
      if (!res.ok) { if (res.code === 'staffExpired') staffExpired(); return; }
      S.staff.ov = res;
      if (S.screen === 'staff' && S.staff.tab !== 'live' && !S.staff.editing) render();
    });
  }
  function loadPending() {
    return call('staffListPending', S.staff.token).then(function (res) {
      if (!res.ok) { if (res.code === 'staffExpired') staffExpired(); return; }
      S.staff.pending = res.members;
      if (S.screen === 'staff' && S.staff.tab === 'members' && !S.staff.editing) render();
    });
  }
  function findMembers() {
    var q = S.staff.query.trim();
    if (!q) { S.staff.found = null; var f0 = $('found'); if (f0) f0.innerHTML = ''; return; }
    call('staffFindMember', S.staff.token, q).then(function (res) {
      if (!res.ok) { if (res.code === 'staffExpired') staffExpired(); return; }
      if (q !== S.staff.query.trim()) return;
      S.staff.found = res.members;
      var f = $('found'); if (f) f.innerHTML = foundHtml(res.members);
    });
  }
  function refreshCands() {
    var st = S.staff, key = st.pos, r = st.data && st.data.live && st.data.live.round;
    if (!key || st.tab !== 'live' || st.candsBusy || S.screen !== 'staff') return;
    if (r && r.status === 'open' && r.posKey === key) return;
    if (document.activeElement && document.activeElement.id === 'addName') return;
    st.candsBusy = true;
    call('staffCandidates', st.token, key).then(function (res) {
      st.candsBusy = false;
      if (!res.ok || st.pos !== key || S.screen !== 'staff') return;
      if (JSON.stringify(res.candidates) === JSON.stringify(st.cands)) return;
      st.cands = res.candidates;
      if (!(document.activeElement && document.activeElement.id === 'addName')) { stopTimers(); render(); }
    });
  }
  function loadCands(key) {
    S.staff.cands = null;
    return call('staffCandidates', S.staff.token, key).then(function (res) {
      if (!res.ok) { if (res.code === 'staffExpired') staffExpired(); return; }
      if (S.staff.pos !== key) return;
      S.staff.cands = res.candidates;
      if (S.screen === 'staff') { stopTimers(); render(); }
    });
  }
  function findRecord(id) {
    var lists = [S.staff.found || [], S.staff.pending || []];
    for (var i = 0; i < lists.length; i++) for (var j = 0; j < lists[i].length; j++) if (lists[i][j].id === id) return lists[i][j];
    return null;
  }
  function act(fn, args, okText, then) {
    setMsg('');
    return call.apply(null, [fn, S.staff.token].concat(args || [])).then(function (res) {
      if (!res.ok) { staffFail(res); return res; }
      if (okText) S.staff.flash = { text: okText, kind: 'ok' };
      if (then) then(res);
      return res;
    });
  }
  function confirmBox(title, body, yesLabel, danger) {
    return new Promise(function (resolve) {
      var m = $('modal');
      $('modalBody').innerHTML = '<h2>' + esc(title) + '</h2><p class="muted">' + esc(body) + '</p>' +
        '<button class="btn ' + (danger ? 'danger' : 'primary') + '" id="mYes">' + esc(yesLabel || t().yes) + '</button>' +
        '<button class="btn secondary" id="mNo">' + esc(t().cancel) + '</button>';
      m.hidden = false;
      var done = function (v) { m.hidden = true; $('modalBody').innerHTML = ''; resolve(v); };
      $('mYes').onclick = function () { done(true); };
      $('mNo').onclick = function () { done(false); };
      m.onclick = function (e) { if (e.target === m) done(false); };
    });
  }
  function copyText(text) {
    var box = $('copyBox');
    var manual = function () { box.innerHTML = '<p class="small" style="margin-top:10px">' + esc(t().copyManual) + '</p><textarea readonly>' + esc(text) + '</textarea>'; var ta = box.querySelector('textarea'); ta.focus(); ta.select(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { setMsg(t().copied, 'ok'); }, manual);
    else manual();
  }

  /* ================================================================ */
  /* Clicks                                                           */
  /* ================================================================ */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action],[data-seg]');
    if (!el || el.disabled) return;
    var segName = el.getAttribute('data-seg');
    if (segName) {
      var val = el.getAttribute('data-val');
      el.parentNode.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === el)); });
      if (segName === 'group') S.sign.group = val;
      if (segName === 'xgroup') S.sign2.group = val;
      if (segName === 'egender') { S.staff.editing.gender = val; keepEdit(); }
      if (segName === 'estatus') S.staff.editing.status = val;
      return;
    }
    var a = el.getAttribute('data-action'), id = el.getAttribute('data-id'), key = el.getAttribute('data-key');
    var st = S.staff;
    switch (a) {
      case 'lang': S.lang = S.lang === 'es' ? 'en' : 'es'; store.set('cv.lang', S.lang); if (S.screen === 'staff' && st.editing) keepEdit(); else { stopTimers(); render(); } break;
      case 'reload': BOOT.page === 'register' ? startRegister() : (go('loading'), startVote()); break;
      case 'print': window.print(); break;
      // registration
      case 'regHome': S.reg.form = blankForm(); go('regHome'); break;
      case 'regNew': go('regForm'); break;
      case 'regLookup': go('regLookup'); break;
      case 'regPartner': S.reg.form.partner = !S.reg.form.partner; stopTimers(); render(); if (S.reg.form.partner && $('pf')) $('pf').focus(); break;
      case 'regSame': S.reg.form.psame = !S.reg.form.psame; stopTimers(); render(); break;
      // voting
      case 'pick': pick(el); break;
      case 'sendVote': sendVote(el); break;
      case 'doorCancel': S.door = null; store.del('cv.door', true); go('loading'); startVote(); break;
      case 'addSpouse': S.sign2 = { name: '', digits: '', group: '' }; go('addSpouse'); break;
      case 'spouseBack': go('loading'); pollLive(); break;
      case 'doorYes': act('staffCheckin', [id, true], t().doorLetIn, function () { loadStaffLive(); }); break;
      case 'doorNo': confirmBox(t().doorNoQ, t().doorNoBody, t().doorNo, true).then(function (y) { if (y) act('staffCheckin', [id, false], null, function () { loadStaffLive(); }); }); break;
      case 'noms': showNoms(false); break;
      case 'incAns':
        var ansVal = el.getAttribute('data-val');
        el.disabled = true;
        call('voterIncumbentAnswer', S.voter.token, id, ansVal).then(function (res) {
          var it = incItems().filter(function (x) { return x.id === id; })[0];
          if (res.ok && it) { it.answer = res.answer; it.editing = false; }
          else if (res.code === 'alreadyConfirmed') { S.nom = null; return showNoms(false); }
          else if (res.code === 'removed' || res.code === 'sessionExpired') { forgetVoter(); S.flash = errText(res.code); return startVote(); }
          stopTimers(); render();
          if (!res.ok) setMsg(errText(res.code));
        });
        break;
      case 'incChange': incItems().forEach(function (x) { if (x.id === id) x.editing = true; }); stopTimers(); render(); break;
      case 'nomPick': if ((S.nom.sent || {})[key]) break; S.nomPick = key; stopTimers(); S.screen = 'pick'; render(); window.scrollTo(0, 0); break;
      case 'nomBack': stopTimers(); S.screen = 'noms'; render(); break;
      case 'nomSet':
        var ix = Number(el.getAttribute('data-i')), np = nomPosition(S.nomPick);
        if (!np || ix < 0) { if (np) S.nom.mine[np.key] = ''; stopTimers(); S.screen = 'noms'; render(); break; }   // Nadie: nothing is sent
        var who = S.nom.pool[ix].n;
        confirmBox(t().nomConfirmQ(who), t().nomConfirmBody(posName(np)), t().nomConfirmYes).then(function (yes) {
          if (!yes) return;
          S.nom.mine[np.key] = who; saveNoms(np.key);
          stopTimers(); S.screen = 'noms'; render();
        });
        break;
      case 'nomDone': S.sig = null; stopTimers(); S.screen = 'wait'; render(); break;
      case 'voterOut': confirmBox(t().signOutQ, t().signOutBody, t().signOutVoter).then(function (y) { if (y) { forgetVoter(); go('loading'); startVote(); } }); break;
      // staff
      case 'staff': if (st.token) openStaff(); else go('staffPin'); break;
      case 'staffOut':
        confirmBox(t().staffOutQ, t().staffOutBody, t().signOut).then(function (y) { if (y) staffSignOutNow(); });
        break;
      case 'tab':
        if (el.getAttribute('data-tab') === 'live') { st.pos = null; st.cands = null; }   // "Reunión" always opens the list of positions
        st.tab = el.getAttribute('data-tab'); st.editing = null; go('staff');
        if (st.tab === 'members') { loadOverview(); loadPending(); if (st.query) findMembers(); } else { loadStaffLive(); loadOverview(); }
        break;
      case 'projector': st.projector = true; st.projLast = 0; go('staff'); projectorPoll(); break;
      case 'exitProjector': st.projector = false; go('staff'); loadStaffLive(); break;
      case 'sound': store.set('cv.sound', soundIsOn() ? 'off' : 'on'); el.textContent = soundIsOn() ? t().soundOn : t().soundOff; if (soundIsOn()) { audioCtx(); sound('chime'); } break;
      case 'openMeeting':
        confirmBox(t().openMeetingQ, t().openMeetingBody, t().openMeeting).then(function (y) { if (y) act('staffOpenMeeting', [], null, loadStaffLive); });
        break;
      case 'newCode':
        confirmBox(t().newCodeQ, t().newCodeBody, t().newCode).then(function (y) { if (y) act('staffNewRoomCode', [], null, loadStaffLive); });
        break;
      case 'present':
        st.presentOpen = !st.presentOpen; st.present = st.presentOpen ? st.present : null;
        stopTimers(); render();
        if (st.presentOpen) loadPresent();
        break;
      case 'kick':
        confirmBox(t().kickQ(el.getAttribute('data-name') || ''), t().kickBody, t().kick, true).then(function (y) { if (y) act('staffKick', [id], null, function () { loadPresent(); loadStaffLive(); }); });
        break;
      case 'allow': act('staffAllow', [id], null, function () { loadPresent(); }); break;
      case 'acta': st.acta = true; stopTimers(); render(); window.scrollTo(0, 0); break;
      case 'actaBack': st.acta = false; stopTimers(); render(); break;
      case 'actaPrint': window.print(); break;
      case 'declare':
        var only = (st.cands || []).filter(function (c) { return c.state === 'active'; }).map(function (c) { return c.name; });
        confirmBox(t().declareQ(only.join(', ')), t().declareBody, t().declareYes).then(function (y) { if (y) act('staffDeclareElected', [key], null, function () { st.pos = key; loadStaffLive(); window.scrollTo(0, 0); }); });
        break;
      case 'manualSave':
        var picked = Array.prototype.map.call(document.querySelectorAll('.manual-pick:checked'), function (x) { return x.value; });
        if (!picked.length) { setMsg(t().manualPick); break; }
        confirmBox(t().manualQ, t().manualBody(picked.join(', ')), t().manualSave).then(function (y) { if (y) act('staffManualResult', [key, picked], t().done, function () { loadStaffLive(); }); });
        break;
      case 'closeMeeting':
        confirmBox(t().closeMeetingQ, t().closeMeetingBody, t().closeMeeting, true).then(function (y) { if (y) act('staffCloseMeeting', [], null, loadStaffLive); });
        break;
      case 'openPos': st.pos = key; st.cands = null; stopTimers(); render(); window.scrollTo(0, 0); loadCands(key); scheduleStaff(); break;
      case 'backToList': st.pos = null; st.cands = null; stopTimers(); render(); window.scrollTo(0, 0); scheduleStaff(); break;
      case 'addCand':
        var nm = ($('addName') || {}).value || '';
        if (!nm.trim()) break;
        act('staffAddCandidate', [st.pos, nm], null, function () { loadCands(st.pos); loadStaffLive(); });
        break;
      case 'withdraw': act('staffSetCandidate', [id, false], null, function () { loadCands(st.pos); }); break;
      case 'accept': act('staffSetCandidate', [id, true], null, function () { loadCands(st.pos); }); break;
      case 'decline': act('staffSetCandidate', [id, false], null, function () { loadCands(st.pos); }); break;
      case 'closeNoms':
        confirmBox(t().closeNomsQ, t().closeNomsBody, t().closeNoms).then(function (y) { if (y) act('staffCloseNominations', [key], null, function () { st.pos = key; loadCands(key); loadStaffLive(); }); });
        break;
      case 'openProps': act('staffStartNominations', [key], null, function () { st.pos = key; loadStaffLive(); window.scrollTo(0, 0); }); break;
      case 'restore': act('staffSetCandidate', [id, true], null, function () { loadCands(st.pos); }); break;
      case 'startRound':
        var go1 = function () { act('staffStartRound', [key], null, function () { st.pos = key; loadStaffLive(); window.scrollTo(0, 0); }); };
        if (el.getAttribute('data-redo')) confirmBox(t().revoteQ, t().revoteBody, t().revote(cfg.seconds_per_position || 30)).then(function (y) { if (y) go1(); });
        else go1();
        break;
      case 'tieBreak': act('staffStartRound', [key, el.getAttribute('data-round')], null, function () { st.pos = key; loadStaffLive(); window.scrollTo(0, 0); }); break;
      case 'addTime': act('staffAddTime', [15], null, loadStaffLive); break;
      case 'stopNow': act('staffStopNow', [], null, loadStaffLive); break;
      case 'showResult': act('staffShowResult', [el.getAttribute('data-show') === '1'], null, loadStaffLive); break;
      case 'copy': copyText(summaryText(st.data.summary)); break;
      case 'publishFinal': act('staffPublishFinal', [el.getAttribute('data-on') === '1'], null, function () { loadOverview().then(function () { stopTimers(); render(); }); }); break;
      case 'reset': act('staffReset', [($('resetWord') || {}).value || ''], t().resetDone, function () { st.lastResult = null; loadStaffLive(); }); break;
      // members
      case 'approveListed': act('staffApproveListed', [], null, function (res) { st.flash = { text: t().approvedListed(res.approved), kind: 'ok' }; loadPending(); loadOverview(); }); break;
      case 'setStatus': act('staffSetStatus', [id, el.getAttribute('data-status')], t().done, function () { loadPending(); loadOverview(); findMembers(); }); break;
      case 'unlock': act('staffUnlock', [id], t().done, function () { loadOverview(); findMembers(); }); break;
      case 'newMember': st.editing = { name: '', phone: '', gender: '', youth: false, address: '', status: 'approved', notes: '', runFor: [] }; ensureSummary(); go('staff'); break;
      case 'editMember': var rec = findRecord(id); if (rec) { st.editing = JSON.parse(JSON.stringify(rec)); ensureSummary(); go('staff'); } break;
      case 'eyouth': st.editing.youth = !st.editing.youth; keepEdit(); break;
      case 'staffRun':
        var er = st.editing.runFor, ei = er.indexOf(key);
        if (ei >= 0) er.splice(ei, 1); else er.push(key);
        el.setAttribute('aria-checked', String(ei < 0));
        break;
      case 'cancelEdit': st.editing = null; go('staff'); loadPending(); break;
      case 'saveMember': saveMember(); break;
    }
  });

  function keepEdit() {
    var e = S.staff.editing;
    if (!e) return;
    ['en', 'ep', 'ea', 'eo'].forEach(function (id) { var el = $(id); if (el) e[{ en: 'name', ep: 'phone', ea: 'address', eo: 'notes' }[id]] = el.value; });
    stopTimers(); render();
  }
  function ensureSummary() { if (!S.staff.data) loadStaffLive(); }
  function saveMember() {
    var e = S.staff.editing;
    ['en', 'ep', 'ea', 'eo'].forEach(function (id) { e[{ en: 'name', ep: 'phone', ea: 'address', eo: 'notes' }[id]] = $(id).value; });
    if (!e.gender) return setMsg(errText('needGender'), 'bad', 'msg2');
    busyBtn('saveBtn', t().sending);
    var payload = { id: e.id, name: e.name, phone: e.phone, gender: e.gender === 'men' ? 'Hombre' : 'Mujer', youth: !!e.youth, address: e.address,
      status: { approved: 'Aprobado', pending: 'Pendiente', inactive: 'Inactivo' }[e.status || 'approved'], notes: e.notes, runFor: e.runFor || [] };
    call('staffSaveMember', S.staff.token, payload).then(function (res) {
      busyBtn('saveBtn');
      if (!res.ok) { if (res.code === 'staffExpired') return staffExpired(); return setMsg(errText(res.code), 'bad', 'msg2'); }
      S.staff.editing = null; S.staff.flash = { text: t().done, kind: 'ok' };
      go('staff'); loadPending(); loadOverview(); findMembers();
    });
  }


  /* ================================================================ */
  /* Practice mode (?practica): the real server code runs in this     */
  /* page on made-up people. Nothing is sent to Google. Tabs in the    */
  /* same browser share one practice meeting.                          */
  /* ================================================================ */
  var PRACTICE = !!BOOT.practice;
  var PR = { ready: null, box: null, rev: null, last: null, KEY: 'icp.practica.state', RKEY: 'icp.practica.rev' };
  var PT = {
    es: { tag: 'PRÁCTICA', note: 'nada cuenta · nombres de ejemplo', start: 'Empiece con Líder → Abrir la reunión',
      leader: 'Líder', member: 'Miembro', screen: 'Pantalla', sim: 'Simular', reset: 'Reiniciar', hide: 'Ocultar', show: 'Práctica',
      pickTitle: 'Entrar como miembro', pickBody: 'Toque una persona de ejemplo. Para votar como otra persona, vuelva aquí y escoja otra.',
      keep: function (n) { return 'Seguir como ' + n; }, holds: 'Puesto actual: ', groups: { women: 'Damas', men: 'Caballeros', youth: 'Jóvenes' },
      opened: function (c) { return 'Abrí la reunión por usted. Código de sala: ' + c; },
      simVotes: function (n) { return n + ' votos de ejemplo enviados'; }, simNoms: function (n) { return n + ' personas nominaron'; },
      simWait: 'Espere a que cierre este puesto', simClosed: 'Se acabó el tiempo de este puesto', simNotOpen: 'Primero abra la reunión',
      resetQ: '¿Empezar la práctica de nuevo?', resetBody: 'Se borra todo lo que hizo en la práctica. La votación real no cambia.', loadFail: 'No se pudo cargar la práctica. Recargue la página.' },
    en: { tag: 'PRACTICE', note: 'nothing counts · sample names', start: 'Start with Leader → Open the meeting',
      leader: 'Leader', member: 'Member', screen: 'Screen', sim: 'Simulate', reset: 'Reset', hide: 'Hide', show: 'Practice',
      pickTitle: 'Sign in as a member', pickBody: 'Tap a sample person. To vote as someone else, come back here and pick another.',
      keep: function (n) { return 'Keep going as ' + n; }, holds: 'Current position: ', groups: { women: 'Women', men: 'Men', youth: 'Youth' },
      opened: function (c) { return 'I opened the meeting for you. Room code: ' + c; },
      simVotes: function (n) { return n + ' sample votes sent'; }, simNoms: function (n) { return n + ' people nominated'; },
      simWait: 'Wait until this position closes', simClosed: 'Time is up for this position', simNotOpen: 'Open the meeting first',
      resetQ: 'Start the practice over?', resetBody: 'Everything you did in practice is erased. The real election does not change.', loadFail: 'The practice could not load. Reload the page.' }
  };
  function P() { return PT[S.lang] || PT.es; }
  function practiceLoad() {
    if (PR.ready) return PR.ready;
    PR.ready = new Promise(function (resolve) {
      var sc = document.createElement('script');
      sc.src = BOOT.practiceSrc || 'practica.js';
      sc.onload = function () {
        PR.box = window.ICP_PRACTICA;
        practiceSync();
        PR.id = Math.random().toString(36).slice(2);
        setInterval(practiceTick, 2000);
        resolve(true);
      };
      sc.onerror = function () { resolve(false); };
      document.head.appendChild(sc);
    });
    return PR.ready;
  }
  // A leader's phone closes each round when its time is up. Here one tab does it (whichever holds the turn).
  function practiceTick() {
    if (!PR.box) return;
    var lease = null, now = Date.now();
    try { lease = JSON.parse(localStorage.getItem('icp.practica.tick') || 'null'); } catch (e) { lease = null; }
    if (lease && lease.id !== PR.id && now - lease.at < 6000) return;
    try { localStorage.setItem('icp.practica.tick', JSON.stringify({ id: PR.id, at: now })); } catch (e) { /* ignore */ }
    practiceSync();
    if (PR.box.helper('tick')) practiceSave();
  }
  // Load the shared practice state when another tab changed it; seed it the first time.
  function practiceSync() {
    var rev = null, st = null;
    try { rev = localStorage.getItem(PR.RKEY); } catch (e) { /* private mode */ }
    if (rev && rev === PR.rev) return;
    try { st = localStorage.getItem(PR.KEY); } catch (e) { st = null; }
    if (st) { PR.box.restore(st); PR.last = st; PR.rev = rev; return; }
    if (!PR.last) { PR.box.seed(); practiceSave(); }
  }
  function practiceSave() {
    var snap = PR.box.snapshot();
    if (snap === PR.last) return;
    PR.last = snap;
    var rev = Date.now() + '.' + Math.random().toString(36).slice(2, 8);
    try { localStorage.setItem(PR.KEY, snap); localStorage.setItem(PR.RKEY, rev); PR.rev = rev; } catch (e) { /* storage full or private: this tab keeps going alone */ }
  }
  function practiceRun(kind, fn, args) {
    return practiceLoad().then(function (ok) {
      if (!ok) return { ok: false, code: 'network' };
      practiceSync();
      var out = kind === 'api' ? PR.box.api(fn, args) : PR.box.helper(fn, args);
      practiceSave();
      out = JSON.parse(JSON.stringify(out == null ? { ok: false, code: 'server' } : out));
      return new Promise(function (r) { setTimeout(function () { r(out); }, 80); });   // feels like a real phone
    });
  }
  function practiceToast(text) {
    var el = $('pbarMsg');
    if (!el) return;
    el.textContent = text; el.hidden = false;
    clearTimeout(PR.toastT); PR.toastT = setTimeout(function () { el.hidden = true; }, 5000);
  }
  function practiceBar() {
    if ($('pbar')) return;
    var bar = document.createElement('div');
    bar.id = 'pbar'; bar.className = 'pbar noprint';
    document.body.appendChild(bar);
    document.body.classList.add('practice');
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pa]');
      if (b) practiceAction(b.getAttribute('data-pa'));
    });
    practiceBarDraw();
  }
  function practiceBarDraw() {
    var bar = $('pbar'), min = store.get('pbarMin', true) === '1', b = function (a, icon, label, on) {
      return '<button type="button" data-pa="' + a + '"' + (on ? ' class="on"' : '') + '><span aria-hidden="true">' + icon + '</span>' + esc(label) + '</button>';
    };
    if (!bar) return;
    var mode = store.get('pmode', true) || '';
    bar.classList.toggle('min', min);
    bar.innerHTML = min ? '<button type="button" class="pbar-pill" data-pa="expand">▴ ' + esc(P().show) + '</button>' :
      '<div class="pbar-t"><b>' + esc(P().tag) + '</b> · ' + esc(P().note) + (mode ? '' : '<small>' + esc(P().start) + '</small>') +
      '<button type="button" class="pbar-x" data-pa="collapse" aria-label="' + esc(P().hide) + '">▾</button></div>' +
      '<div class="pbar-msg" id="pbarMsg" role="status" hidden></div>' +
      '<div class="pbar-b">' + b('leader', '👤', P().leader, mode === 'leader') + b('member', '📱', P().member, mode === 'member') +
      b('screen', '📺', P().screen, mode === 'screen') + b('sim', '⚡', P().sim) + b('reset', '↺', P().reset) + '</div>';
  }
  function practiceStaff() {
    if (S.staff.token) return Promise.resolve(true);
    return practiceLoad().then(function () { return call('staffSignIn', PR.box.pins.PASTOR_PIN); }).then(function (res) {
      if (!res.ok) { practiceToast(errText(res.code)); return false; }
      var st = S.staff;
      st.token = res.token; st.role = res.role; st.who = res.who; st.can = res.can; st.tab = 'live'; st.data = null;
      store.set('cv.staff', res.token, true); store.set('cv.role', res.role, true); store.set('cv.who', res.who, true); store.set('cv.can', JSON.stringify(res.can), true);
      return true;
    });
  }
  function practiceMode(mode) { store.set('pmode', mode, true); if (mode === 'screen') store.set('pbarMin', '1', true); practiceBarDraw(); }
  function practiceLeader() {
    stopTimers(); S.staff.projector = false; practiceMode('leader');
    practiceStaff().then(function (ok) { if (ok) openStaff(); });
  }
  function practiceScreen() {
    stopTimers(); practiceMode('screen');
    practiceStaff().then(function (ok) { if (!ok) return; S.staff.projector = true; S.staff.projLast = 0; go('staff'); projectorPoll(); });
  }
  function practiceSignInAs(p) {
    stopTimers(); S.staff.projector = false; practiceMode('member');
    $('modal').hidden = true;
    practiceRun('helper', 'room').then(function (room) {
      if (!room.ok) { practiceToast(errText(room.code)); return null; }
      if (room.opened) practiceToast(P().opened(room.code));
      return call('voterSignIn', p.name, p.digits, p.group, room.code);
    }).then(function (res) {
      if (!res) return;
      if (!res.ok) { practiceToast(errText(res.code)); return startVote(); }
      S.voter = { token: res.token, name: res.voterName, group: res.group, meetingId: res.token.split('.')[0], picks: {}, sent: {} };
      S.nom = null; S.nomAuto = !!cfg.nominations_on_phone;
      store.set('cv.voter', JSON.stringify(S.voter), true);
      go('loading'); pollLive();
    });
  }
  function practicePicker() {
    practiceRun('helper', 'people').then(function (people) {
      var groups = { women: [], men: [], youth: [] };
      (people || []).forEach(function (p, i) { p.i = i; (groups[p.group] || groups.men).push(p); });
      var h = '<h2>' + esc(P().pickTitle) + '</h2><p class="muted">' + esc(P().pickBody) + '</p>';
      if (S.voter) h += '<button class="btn primary" data-pp="keep">' + esc(P().keep(S.voter.name)) + '</button>';
      ['women', 'men', 'youth'].forEach(function (g) {
        h += '<h3 class="pp-group">' + esc(P().groups[g]) + '</h3><div class="pp-list">' + groups[g].map(function (p) {
          return '<button type="button" class="pp-person" data-pp="' + p.i + '"><b>' + esc(p.title) + '</b>' +
            (p.holds.length ? '<small>' + esc(P().holds + p.holds.join(' · ')) + '</small>' : '') + '</button>';
        }).join('') + '</div>';
      });
      h += '<button class="btn secondary" id="mNo">' + esc(t().cancel) + '</button>';
      var m = $('modal');
      $('modalBody').innerHTML = h; m.hidden = false; $('modalBody').scrollTop = 0;
      $('mNo').onclick = function () { m.hidden = true; };
      m.onclick = function (e) {
        if (e.target === m) { m.hidden = true; return; }
        var b = e.target.closest('[data-pp]');
        if (!b) return;
        var v = b.getAttribute('data-pp');
        if (v === 'keep') { m.hidden = true; stopTimers(); S.staff.projector = false; practiceMode('member'); go('loading'); pollLive(); return; }
        practiceSignInAs(people[Number(v)]);
      };
    });
  }
  function practiceAction(a) {
    if (a === 'collapse' || a === 'expand') { store.set('pbarMin', a === 'collapse' ? '1' : '0', true); return practiceBarDraw(); }
    if (a === 'leader') return practiceLeader();
    if (a === 'screen') return practiceScreen();
    if (a === 'member') return practicePicker();
    if (a === 'sim') {
      return practiceRun('helper', 'simulate', [S.voter && S.voter.name]).then(function (res) {
        if (res.ok) practiceToast(res.kind === 'votes' ? P().simVotes(res.n) : P().simNoms(res.n));
        else practiceToast(res.code === 'roundRunning' ? P().simWait : res.code === 'roundClosed' ? P().simClosed : res.code === 'notOpen' ? P().simNotOpen : errText(res.code));
      });
    }
    if (a === 'reset') {
      return confirmBox(P().resetQ, P().resetBody, P().reset, true).then(function (yes) {
        if (!yes) return;
        try { localStorage.removeItem(PR.KEY); localStorage.removeItem(PR.RKEY); } catch (e) { /* ignore */ }
        try { Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('practica.') === 0) sessionStorage.removeItem(k); }); } catch (e) { /* ignore */ }
        location.reload();
      });
    }
  }

  /* ================================================================ */
  /* Start                                                            */
  /* ================================================================ */
  function start() {
    if (BOOT.page === 'qr' || BOOT.page === 'qrRegister') { go(BOOT.page); return; }
    if (PRACTICE && BOOT.page !== 'register') {
      practiceBar();
      var pm = store.get('pmode', true);
      if (pm === 'screen' && S.staff.token) return practiceScreen();
      if (pm === 'member') { render(); return startVote(); }
    }
    render();
    if (BOOT.page === 'register') startRegister();
    else if (S.staff.token) openStaff();
    else startVote();
  }
  if (BOOT.config) { start(); return; }
  // GitHub Pages: fetch the church settings first, then start.
  render();
  (function boot(tries) {
    call('getBoot').then(function (res) {
      if (!res || !res.ok) {
        if (tries < 2) return setTimeout(function () { boot(tries + 1); }, 1500);
        S.flash = errText(res && res.code); return start();
      }
      BOOT.config = cfg = res.config || {};
      if (!store.get('cv.lang')) S.lang = cfg.default_language === 'en' ? 'en' : 'es';
      var reg = BOOT.page === 'register' || BOOT.page === 'qrRegister';
      document.title = (cfg.church_name ? cfg.church_name + ' · ' : '') + (reg ? T.es.regTitle : (S.lang === 'en' ? cfg.title_en : cfg.title_es));
      start();
    });
  })(0);
})();
