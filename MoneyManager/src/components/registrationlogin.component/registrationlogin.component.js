window.initializeRegistrationLogin = function (root) {
  var forms = {
    login: root.querySelector('#loginF'),
    register: root.querySelector('#registerF')
  };

  if (!forms.login || !forms.register) {
    throw new Error('The login and registration forms were not found.');
  }

  var listeners = [];
  function addListener(element, eventName, handler) {
    element.addEventListener(eventName, handler);
    listeners.push(function () {
      element.removeEventListener(eventName, handler);
    });
  }

  function setMode(mode, focus) {
    root.dataset.mode = mode;
    Object.keys(forms).forEach(function (key) {
      var active = key === mode;
      var form = forms[key];
      form.setAttribute('aria-hidden', active ? 'false' : 'true');
      form.querySelectorAll('input,button,a').forEach(function (element) {
        if (active) element.removeAttribute('tabindex');
        else element.tabIndex = -1;
      });
    });

    root.querySelectorAll('.auth-seg [data-auth-switch]').forEach(function (button) {
      var active = button.dataset.authSwitch === mode;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    if (focus) {
      var firstInput = forms[mode].querySelector('input');
      if (firstInput) firstInput.focus({ preventScroll: true });
    }
  }

  root.querySelectorAll('[data-auth-switch]').forEach(function (button) {
    addListener(button, 'click', function () {
      setMode(button.dataset.authSwitch, true);
    });
  });

  root.querySelectorAll('[data-pw-toggle]').forEach(function (button) {
    addListener(button, 'click', function () {
      var input = root.querySelector('#' + button.dataset.pwToggle);
      if (!input) return;

      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      button.setAttribute('aria-pressed', String(show));
    });
  });

  Object.keys(forms).forEach(function (key) {
    addListener(forms[key], 'submit', function (event) {
      event.preventDefault();
      forms[key].querySelectorAll('input[required]').forEach(function (input) {
        input.classList.toggle('is-invalid', !input.checkValidity());
      });
    });
  });

  setMode(root.dataset.mode === 'register' ? 'register' : 'login', false);

  return function () {
    listeners.forEach(function (removeListener) {
      removeListener();
    });
  };
};
