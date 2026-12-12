// Guarda un cambio revisado, inspecciona los archivos modificados, verifica la versión persistida y solicita su reanálisis.
// Security es obligatorio: si falta o no puede completar la inspección, no se escribe.
function sameBytes(left, right) {
  if (!(left instanceof Uint8Array) || !(right instanceof Uint8Array) || left.length !== right.length) return false;
  for (let index = 0; index < left.length; index++) if (left[index] !== right[index]) return false;
  return true;
}

export async function commitApprovedPatch({
  approved,
  projectId,
  baseVersionId,
  files,
  message,
  vcs,
  analysis,
  security
} = {}) {
  if (approved !== true) throw Error('El cambio necesita aprobación explícita antes de guardarse.');
  if (typeof projectId !== 'string' || !projectId) throw Error('Proyecto no válido.');
  if (typeof baseVersionId !== 'string' || !baseVersionId) throw Error('Versión base no válida.');
  if (!files || typeof files !== 'object' || Array.isArray(files)) throw Error('No se recibieron los archivos aprobados.');
  for (const name of ['commit', 'read', 'sha', 'th']) {
    if (typeof vcs?.[name] !== 'function') throw Error('El sistema de versiones no está disponible: ' + name);
  }
  if (typeof analysis?.request !== 'function') throw Error('El sistema de análisis compartido no está disponible.');
  if (typeof security?.inspectSecurityChanges !== 'function') {
    throw Error('La inspección de seguridad no está disponible. No se guardó ningún cambio.');
  }

  // Identifica los archivos realmente añadidos o modificados comparando con la versión base.
  const baseFiles = await vcs.read(baseVersionId);
  if (!baseFiles || typeof baseFiles !== 'object' || Array.isArray(baseFiles)) {
    throw Error('No se pudo leer la versión base para comprobar la seguridad.');
  }
  const changedFiles = Object.create(null);
  for (const [path, content] of Object.entries(files)) {
    if (typeof path !== 'string' || !path || !(content instanceof Uint8Array)) {
      throw Error('Archivo aprobado no válido: ' + String(path));
    }
    if (!Object.hasOwn(baseFiles, path) || !sameBytes(baseFiles[path], content)) changedFiles[path] = content;
  }

  // La inspección se ejecuta antes de commit(). Los hallazgos o análisis incompletos bloquean la escritura.
  const securityReport = await security.inspectSecurityChanges(changedFiles);
  if (!securityReport || securityReport.complete !== true ||
      !Array.isArray(securityReport.findings) || securityReport.findings.length > 0) {
    return {
      securityBlocked: true,
      securityReport: securityReport || null,
      securityError: null,
      saved: null,
      verified: false,
      files: null,
      report: null,
      reanalysisError: null
    };
  }

  // commit() aplica compare-and-swap: si la versión base quedó obsoleta, no escribe.
  const saved = await vcs.commit(projectId, files, message, 'dev', baseVersionId);
  let verifiedFiles;

  try {
    verifiedFiles = await vcs.read(saved.id);
    const expectedPaths = Object.keys(files).sort();
    const actualPaths = Object.keys(verifiedFiles).sort();
    if (expectedPaths.length !== actualPaths.length ||
        expectedPaths.some((path, index) => path !== actualPaths[index])) {
      throw Error('Los archivos guardados no coinciden con la lista aprobada.');
    }

    const expectedTree = Object.create(null);
    for (const path of expectedPaths) {
      const expected = files[path];
      const actual = verifiedFiles[path];
      if (!(expected instanceof Uint8Array) || !(actual instanceof Uint8Array)) {
        throw Error('Contenido no válido al verificar: ' + path);
      }
      const expectedHash = await vcs.sha(expected);
      if (await vcs.sha(actual) !== expectedHash) {
        throw Error('El archivo guardado no coincide con el contenido aprobado: ' + path);
      }
      expectedTree[path] = expectedHash;
    }

    if (saved.th !== await vcs.th(expectedTree) ||
        saved.th !== await vcs.th(saved.tree)) {
      throw Error('La huella de la nueva versión no coincide con los archivos aprobados.');
    }
  } catch (verificationError) {
    // La versión ya se guardó. No se intenta revertirla ni repetir el cambio.
    return { saved, verified: false, verificationError, files: null, report: null, reanalysisError: null, securityReport };
  }

  try {
    const result = await analysis.request({
      projectId,
      expectedVersionId: saved.id,
      files: verifiedFiles
    });
    if (result?.projectId !== projectId || result?.latest?.id !== saved.id || !result.report) {
      throw Error('El análisis no devolvió resultados para la versión recién guardada.');
    }
    return { saved, verified: true, files: verifiedFiles, report: result.report, reanalysisError: null, securityReport };
  } catch (reanalysisError) {
    // Un fallo del análisis posterior no invalida ni deshace la versión ya verificada.
    return { saved, verified: true, files: verifiedFiles, report: null, reanalysisError, securityReport };
  }
}
