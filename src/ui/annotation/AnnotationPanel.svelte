<script>
  import { onDestroy } from 'svelte'
  import { identityState, identityCapabilities } from '../../identity/identityState.js'
  import { pendingState } from '../../identity/IdentityProvider.js'
  import { createAnnotationStore } from '../../rdf/annotations/AnnotationStore.js'
  import { LOCAL_USER_ID } from '../../rdf/annotations/localAnnotationStore.js'
  import { publicNameFor } from '../../rdf/annotations/annotationRdf.js'
  import { contributionRoute, normalizeSstimIri } from '../contribute/issueDraft.js'

  // `notes: false` renders only `between`: for an entry proposed in a link,
  // which has no SSTIM identity yet to annotate or to suggest a correction to.
  const { target, between, notes = true } = $props()

  let auth = $state(pendingState('anonymous'))
  let annotations = $state([])
  let annotationText = $state('')
  let annotationVisibility = $state('private')
  let annotationShowName = $state(false)
  let error = $state(null)
  let saving = $state(false)

  let editingId = $state(null)
  let editText = $state('')
  let editVisibility = $state('private')
  let editShowName = $state(false)
  let editError = $state(null)

  const unsubscribeAuth = identityState.subscribe((value) => {
    auth = value
  })

  // The name a public note may be signed with: one the person set, never the
  // email's local part (GB-03). Empty means public notes go out as anonymous.
  const publicName = $derived(publicNameFor(auth.identity))
  // Only an account makes a note readable by others; on this device alone
  // "public" only decides which graph an export puts it in.
  const sharesNotes = $derived(identityCapabilities().canSignIn)

  function publicNotice(showName) {
    const signedAs = showName && publicName ? `signed ${publicName}` : 'signed “anonymous”'
    const hint = publicName || !auth.identity.authenticated ? '' : ' Set a display name in your profile to sign with it.'
    return `Anyone can read a public note, ${signedAs}. Your account and email address are never shown.${hint}`
  }

  $effect(() => {
    target?.iri
    editingId = null
    editError = null
  })

  $effect(() => {
    const targetIri = target?.iri
    const userId = auth.identity.subject
    annotations = []
    error = null

    // No auth.configured gate: with Firebase absent the store is local,
    // which keeps the browser writable on a self-hosted instance.
    if (!targetIri) return

    let cancelled = false
    let unsubscribeAnnotations = null

    createAnnotationStore(userId)
      .then((store) => {
        if (cancelled) return
        unsubscribeAnnotations = store.subscribeForTarget(
          targetIri,
          (value) => {
            annotations = value
          },
          (e) => {
            error = e.message
          },
        )
      })
      .catch((e) => {
        if (!cancelled) error = e.message
      })

    return () => {
      cancelled = true
      unsubscribeAnnotations?.()
    }
  })

  onDestroy(unsubscribeAuth)

  async function saveAnnotation(event) {
    event.preventDefault()
    const text = annotationText.trim()
    if (!text || saving || !target?.iri) return

    saving = true
    error = null
    try {
      const store = await createAnnotationStore(auth.identity.subject)
      await store.add({
        annotatesNode: target.iri,
        annotationType: 'commenting',
        annotationText: text,
        visibility: annotationVisibility,
        showName: annotationShowName,
        authorName: publicName,
      })
      annotationText = ''
    } catch (e) {
      error = e.message
    } finally {
      saving = false
    }
  }

  function startEditing(annotation) {
    editingId = annotation.id
    editText = annotation.annotationText
    editVisibility = annotation.visibility
    editShowName = annotation.showName === true
    editError = null
  }

  function cancelEditing() {
    editingId = null
    editError = null
  }

  async function saveEdit(event) {
    event.preventDefault()
    const text = editText.trim()
    if (!text || saving) return

    saving = true
    editError = null
    try {
      const store = await createAnnotationStore(auth.identity.subject)
      await store.update(editingId, {
        annotationText: text,
        visibility: editVisibility,
        showName: editShowName,
        authorName: publicName,
      })
      editingId = null
    } catch (e) {
      editError = e.message
    } finally {
      saving = false
    }
  }

  async function removeAnnotation(id) {
    if (saving) return

    saving = true
    error = null
    try {
      const store = await createAnnotationStore(auth.identity.subject)
      await store.remove(id)
    } catch (e) {
      error = e.message
    } finally {
      saving = false
    }
  }

  function shortDate(value) {
    if (!value) return ''
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value))
  }

  // Ownership is a property of the store that produced the record, not of the
  // Firebase uid: a local annotation was written by this device, so it is the
  // reader's own even with nobody signed in.
  function isOwnAnnotation(annotation) {
    if (annotation.userId === LOCAL_USER_ID) return true
    return Boolean(auth.identity.subject) && auth.identity.subject === annotation.userId
  }

  function authorLabel(annotation) {
    if (isOwnAnnotation(annotation)) return 'You'
    const name = annotation.authorName?.trim()
    return name || 'Anonymous'
  }

  // How one of your own public notes appears to everyone else.
  function signedAs(annotation) {
    if (!sharesNotes || annotation.visibility !== 'public') return ''
    return annotation.showName && publicName ? `as ${publicName}` : 'as anonymous'
  }
</script>

<div class="annotations">
  {#if notes && target?.iri && normalizeSstimIri(target.iri)}
    <p class="feedback-link">
      <a href={contributionRoute(target.iri, target.recordLabel ?? target.label)}>
        Suggest an improvement to this entry
      </a>
    </p>
  {/if}
  {#if !notes}
    <!-- Nothing to annotate: see the `notes` prop. -->
  {:else if !auth.ready}
    <p class="status"><small>Loading…</small></p>
  {:else}
    {#if !identityCapabilities().canSignIn}
      <p class="status"><small>Notes are kept on this device.</small></p>
    {/if}
    {#if target?.iri}
      <form onsubmit={saveAnnotation} class="annotation-form">
        <textarea
          rows="3"
          placeholder="Add a note…"
          bind:value={annotationText}
          disabled={saving}
        ></textarea>
        <div class="form-row">
          <div class="visibility-toggle" role="radiogroup" aria-label="Note visibility">
            <button
              type="button"
              class="visibility-option"
              class:active={annotationVisibility === 'public'}
              role="radio"
              aria-checked={annotationVisibility === 'public'}
              onclick={() => (annotationVisibility = 'public')}
              title="Anyone can read this note"
            >Public</button>
            <button
              type="button"
              class="visibility-option"
              class:active={annotationVisibility === 'private'}
              role="radio"
              aria-checked={annotationVisibility === 'private'}
              onclick={() => (annotationVisibility = 'private')}
              title="Only you can read this note"
            >Private</button>
          </div>
          <button type="submit" aria-busy={saving} disabled={saving || !annotationText.trim()}>
            Save note
          </button>
        </div>
        {#if sharesNotes && annotationVisibility === 'public'}
          <div class="public-choice">
            <label class="sign-choice">
              <input type="checkbox" bind:checked={annotationShowName} disabled={saving || !publicName} />
              {publicName ? `Show my name (${publicName})` : 'Show my name'}
            </label>
            <p class="public-notice"><small>{publicNotice(annotationShowName)}</small></p>
          </div>
        {/if}
      </form>
    {:else if auth.identity.authenticated}
      <p class="status"><small>No annotatable IRI selected.</small></p>
    {:else}
      <p class="status"><small>Sign in to add or edit notes.</small></p>
    {/if}

    {#if error}
      <p class="annotation-error"><small>{error}</small></p>
    {/if}
  {/if}

  {#if between}
    <div class="annotation-between">
      {@render between()}
    </div>
  {/if}

  {#if notes && annotations.length}
    <ul class="notes-list">
      {#each annotations as annotation (annotation.id)}
        {@const isMine = isOwnAnnotation(annotation)}
        <li class:editing={editingId === annotation.id}>
          {#if editingId === annotation.id}
            <form onsubmit={saveEdit} class="edit-form">
              <textarea
                rows="3"
                bind:value={editText}
                disabled={saving}
              ></textarea>
              <div class="form-row">
                <div class="visibility-toggle" role="radiogroup" aria-label="Note visibility">
                  <button
                    type="button"
                    class="visibility-option"
                    class:active={editVisibility === 'public'}
                    role="radio"
                    aria-checked={editVisibility === 'public'}
                    onclick={() => (editVisibility = 'public')}
                  >Public</button>
                  <button
                    type="button"
                    class="visibility-option"
                    class:active={editVisibility === 'private'}
                    role="radio"
                    aria-checked={editVisibility === 'private'}
                    onclick={() => (editVisibility = 'private')}
                  >Private</button>
                </div>
                <div class="edit-actions">
                  <button type="button" class="secondary outline" onclick={cancelEditing} disabled={saving}>Cancel</button>
                  <button type="submit" aria-busy={saving} disabled={saving || !editText.trim()}>Save</button>
                </div>
              </div>
              {#if sharesNotes && editVisibility === 'public'}
                <div class="public-choice">
                  <label class="sign-choice">
                    <input type="checkbox" bind:checked={editShowName} disabled={saving || !publicName} />
                    {publicName ? `Show my name (${publicName})` : 'Show my name'}
                  </label>
                  <p class="public-notice"><small>{publicNotice(editShowName)}</small></p>
                </div>
              {/if}
              {#if editError}
                <p class="annotation-error"><small>{editError}</small></p>
              {/if}
            </form>
          {:else}
            <p class="note-text">{annotation.annotationText}</p>
            <div class="note-meta">
              <span class="meta-line">
                <span class="author">{authorLabel(annotation)}</span>
                <span class="dot" aria-hidden="true">·</span>
                <span class="visibility-chip {annotation.visibility}">{annotation.visibility}</span>
                {#if isMine && signedAs(annotation)}
                  <span class="signed-as">{signedAs(annotation)}</span>
                {/if}
                <span class="dot" aria-hidden="true">·</span>
                <span>{shortDate(annotation.updatedAt || annotation.createdAt)}</span>
              </span>
              {#if isMine}
                <span class="actions">
                  <button type="button" class="link-btn" onclick={() => startEditing(annotation)} disabled={saving}>Edit</button>
                  <button type="button" class="link-btn danger" onclick={() => removeAnnotation(annotation.id)} disabled={saving}>Delete</button>
                </span>
              {/if}
            </div>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .annotations {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  .feedback-link { margin: 0; font-size: 0.83rem; }

  .annotation-form,
  .edit-form {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    margin: 0;
  }

  .annotation-form textarea,
  .edit-form textarea {
    margin: 0;
    padding: 0.5rem 0.6rem;
    font-size: 0.85rem;
    line-height: 1.35;
    resize: vertical;
  }

  .form-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .public-choice {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }
  .sign-choice {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    margin: 0;
    font-size: 0.75rem;
  }
  .sign-choice input {
    margin: 0;
  }
  .public-notice {
    margin: 0;
    color: var(--pico-muted-color);
    line-height: 1.3;
  }
  .signed-as {
    color: var(--pico-muted-color);
  }
  .visibility-toggle {
    display: inline-flex;
    border: 1px solid var(--app-border);
    border-radius: 0.35rem;
    overflow: hidden;
  }

  .visibility-option {
    margin: 0;
    padding: 0.32rem 0.6rem;
    font-size: 0.7rem;
    font-weight: 500;
    background: transparent;
    border: none;
    color: var(--pico-muted-color);
    cursor: pointer;
    line-height: 1;
    width: auto;
  }
  .visibility-option:hover { background: var(--app-surface-3); color: var(--app-text); }
  .visibility-option.active {
    background: var(--app-surface-3);
    color: var(--app-text-strong);
  }
  .visibility-option + .visibility-option {
    border-left: 1px solid var(--app-border);
  }

  .annotation-form > .form-row > button[type="submit"],
  .edit-form .edit-actions button {
    margin: 0;
    padding: 0.35rem 0.7rem;
    font-size: 0.78rem;
    width: auto;
  }

  .edit-actions {
    display: flex;
    gap: 0.35rem;
  }

  .annotation-between {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .status {
    margin: 0;
  }

  .notes-list {
    display: grid;
    gap: 0.45rem;
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .notes-list li {
    padding: 0.55rem 0.65rem;
    border: 1px solid var(--app-border);
    border-radius: 0.35rem;
  }
  .notes-list li.editing {
    border-color: var(--app-accent);
    background: var(--app-surface-2);
  }

  .note-text {
    margin: 0 0 0.4rem;
    font-size: 0.82rem;
    line-height: 1.4;
    white-space: pre-wrap;
  }

  .note-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    font-size: 0.7rem;
  }

  .meta-line {
    display: inline-flex;
    align-items: center;
    gap: 0.32rem;
    color: var(--pico-muted-color);
    flex-wrap: wrap;
  }

  .author {
    font-weight: 600;
    color: var(--app-text);
  }

  .meta-line .dot {
    opacity: 0.5;
  }

  .visibility-chip {
    padding: 0.05rem 0.4rem;
    border-radius: 0.85rem;
    font-size: 0.62rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border: 1px solid var(--app-border);
    color: var(--pico-muted-color);
  }
  .visibility-chip.public {
    color: var(--app-accent);
    border-color: color-mix(in srgb, var(--app-accent) 45%, transparent);
    background: color-mix(in srgb, var(--app-accent) 12%, transparent);
  }
  .visibility-chip.private {
    color: var(--app-warn);
    border-color: color-mix(in srgb, var(--app-warn) 45%, transparent);
    background: color-mix(in srgb, var(--app-warn) 12%, transparent);
  }

  .actions {
    display: inline-flex;
    gap: 0.55rem;
    flex-shrink: 0;
  }

  .link-btn {
    width: auto;
    margin: 0;
    padding: 0;
    background: transparent;
    border: none;
    color: var(--pico-muted-color);
    cursor: pointer;
    font-size: 0.7rem;
  }
  .link-btn:hover { color: var(--app-text); text-decoration: underline; }
  .link-btn.danger:hover { color: var(--app-error); }
  .link-btn:disabled { opacity: 0.5; cursor: default; text-decoration: none; }

  .annotation-error {
    margin: 0;
    color: var(--pico-color-red-500, #d33);
  }
</style>
