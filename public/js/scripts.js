// alert('ok');

let authorLinks = document.querySelectorAll("a");
for (link of authorLinks) {
    link.addEventListener("click", getAuthorInfo);
}

async function getAuthorInfo() {
    
    let url = `/api/author/${this.id}`;
    let res = await fetch(url);
    let data = await res.json();
    console.log(data);

    let authorInfo = document.querySelector("#authorInfo");
    authorInfo.innerHTML = `<h1> ${data[0].firstName} ${data[0].lastName} </h1>`;
    authorInfo.innerHTML += `<img src="${data[0].portrait}" width="200"><br>`;

    const myModal = new bootstrap.Modal(document.querySelector('#authorModal'));
    myModal.show();
}