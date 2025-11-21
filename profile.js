const profilePic = document.getElementById("profile-pic");
const profileName = document.getElementById("profile-name");
const uploadPic = document.getElementById("upload-pic");
const btnSaveProfile = document.getElementById("profile-save");

// Cargar datos guardados del perfil
function loadProfile() {
  const user = JSON.parse(localStorage.getItem("currentUser"));
  if (user) {
    profileName.textContent = user.name || "Usuario";
    if (user.photo) {
      profilePic.src = user.photo;
    }
  } else {
    profileName.textContent = "No hay sesión activa";
  }
}

loadProfile();

// Guardar cambios de perfil
btnSaveProfile.addEventListener("click", () => {
  let user = JSON.parse(localStorage.getItem("currentUser"));
  if (!user) {
    alert("No hay sesión activa");
    return;
  }

  // Manejar foto
  if (uploadPic.files && uploadPic.files[0]) {
    const reader = new FileReader();
    reader.onload = function (e) {
      user.photo = e.target.result;

      // Guardar en currentUser
      localStorage.setItem("currentUser", JSON.stringify(user));

      // Actualizar también en la BD general
      const db = JSON.parse(localStorage.getItem("sistema-tutorias-demo-v1")) || { users: [] };
      const idx = db.users.findIndex(u => u.email === user.email);
      if(idx >= 0){
        db.users[idx] = user;
        localStorage.setItem("sistema-tutorias-demo-v1", JSON.stringify(db));
      }

      profilePic.src = user.photo;
      alert("Perfil actualizado correctamente ✅");
    };
    reader.readAsDataURL(uploadPic.files[0]);
  } else {
    // Guardar en currentUser
    localStorage.setItem("currentUser", JSON.stringify(user));

    // Actualizar en la BD general
    const db = JSON.parse(localStorage.getItem("sistema-tutorias-demo-v1")) || { users: [] };
    const idx = db.users.findIndex(u => u.email === user.email);
    if(idx >= 0){
      db.users[idx] = user;
      localStorage.setItem("sistema-tutorias-demo-v1", JSON.stringify(db));
    }

    alert("Perfil actualizado correctamente ✅");
  }
});
