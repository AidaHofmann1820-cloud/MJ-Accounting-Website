const enrollment = document.querySelector('.enrollment-form');

if (window.PDFLib) {
  const spanish = document.documentElement.lang === 'es';
  const status = enrollment.querySelector('.enrollment-status');
  const submit = enrollment.querySelector('button[type="submit"]');
  const plan = enrollment.elements.plan;
  const otherPlan = enrollment.elements.other;
  const otherLabel = document.querySelector('#other-plan');

  plan.addEventListener('change', () => {
    const isOther = plan.value === (spanish ? 'Otro' : 'Other');
    otherLabel.hidden = !isOther;
    otherPlan.disabled = !isOther;
    otherPlan.required = isOther;
  });

  enrollment.addEventListener('submit', async (event) => {
    event.preventDefault();
    submit.disabled = true;
    status.textContent = spanish ? 'Preparando el PDF…' : 'Preparing your PDF…';
    try {
      const response = await fetch(enrollment.dataset.pdf);
      if (!response.ok) throw new Error('PDF template unavailable');
      const documentPdf = await PDFLib.PDFDocument.load(await response.arrayBuffer());
      const form = documentPdf.getForm();
      const values = new FormData(enrollment);
      for (const field of form.getFields()) {
        const name = field.getName();
        const value = name === 'plan' && values.has('other')
          ? values.get('other')
          : values.get(name);
        field.setText(value.trim());
      }
      form.flatten();
      const bytes = await documentPdf.save();
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      const download = document.createElement('a');
      download.href = url;
      download.download = spanish ? 'inscripcion-membresia.pdf' : 'membership-enrollment.pdf';
      document.body.append(download);
      download.click();
      download.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      status.textContent = spanish
        ? 'Ahora suba el PDF guardado al portal seguro para enviar su inscripción.'
        : 'Now upload the saved PDF through the secure portal to submit your enrollment.';
    } catch {
      status.textContent = spanish
        ? 'No se pudo guardar el PDF. Puede usar el PDF rellenable y subirlo al portal seguro.'
        : 'The PDF could not be saved. You can use the fillable PDF and upload it through the secure portal.';
    } finally {
      submit.disabled = false;
    }
  });

  enrollment.hidden = false;
  submit.disabled = false;
} else if (document.documentElement.lang === 'es') {
  enrollment.querySelector('.enrollment-status').textContent =
    'No se pudo cargar la opción para guardar. Vuelva a cargar esta página para intentarlo de nuevo.';
}
