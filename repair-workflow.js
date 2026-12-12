// Guarda un cambio ya revisado, verifica la versión persistida y solicita su reanálisis.
// La aprobación debe proceder de la acción explícita de aceptación de la interfaz.
export async function commitApprovedPatch({
  approved,
  projectId,
  baseVersionId,
  files,
  message,
  vcs,
  analysis
} = {}) {
  if (approved !== true) throw Error('El cambio necesita aprobación explícita antes de guardarse.');
  if (typeof projectId !== 'string' || !projectId) throw Error('Proyecto no válido.');
  if (typeof baseVersionId !== 'string' || !baseVersionId) throw Error('Versión base no válida.');
  if (!files || typeof files !== 'object' || Array.isArray(files)) throw Error('No se recibieron los archivos aprobados.');
  for (const name of ['commit', 'read', 'sha', 'th']) {
    if (typeof vcs?.[name] !== 'function') throw Error('El sistema de versiones no está disponible: ' + name);
  }
  if (typeof analysis?.request !== 'function') throw Error('El sistema de análisis compartido no está disponible.');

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
    return { saved, verified: false, verificationError, files: null, report: null, reanalysisError: null };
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
    return { saved, verified: true, files: verifiedFiles, report: result.report, reanalysisError: null };
  } catch (reanalysisError) {
    // Un fallo del análisis posterior no invalida ni deshace la versión ya verificada.
    return { saved, verified: true, files: verifiedFiles, report: null, reanalysisError };
  }
}
