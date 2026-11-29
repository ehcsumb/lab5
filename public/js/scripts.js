// alert('ok');

let authorLinks = document.querySelectorAll("a");
for (link of authorLinks) {
    link.addEventListener("click", getAuthorInfo);
}

async function getAuthorInfo() {
    
    let url = `/api/author/${this.id}`;
    let res = await fetch(url);
    let data = await res.json();
    data = data[0];
    console.log(data);

    // timestamps have to be converted to something friendlier
    let dob = new Date(data.dob).toLocaleDateString("en-US");
    let dod = new Date(data.dod).toLocaleDateString("en-US");

    let authorInfo = document.querySelector("#authorInfo");
    authorInfo.innerHTML = 
        `<h1 class="mb-3"> ${data.firstName} ${data.lastName} </h1>
        <div class="container mb-6">
            <div class="row justify-content-between">
                <div class="col">
                    <div class="container">
                        <div class="row">
                            <div class="col fw-bold">Date of birth</div>
                            <div class="col">${dob}</div>
                        </div>
                        <div class="row">
                            <div class="col fw-bold">Date of death</div>
                            <div class="col">${dod}</div>
                        </div>
                        <div class="row">
                            <div class="col fw-bold">Sex</div>
                            <div class="col">${data.sex}</div>
                        </div>
                        <div class="row">
                            <div class="col fw-bold">Profession</div>
                            <div class="col">${data.profession}</div>
                        </div>
                        <div class="row">
                            <div class="col fw-bold">Country</div>
                            <div class="col">${data.country}</div>
                        </div>
                    </div>
                </div>
                <div class="col-auto">
                    <img class="px-3" src="${data.portrait}" width="200">
                </div>

            </div>
        </div>
        <hr>
        <div class="container-fluid m-6">
            <p>${data.biography}</p>
        </div>
        `;

    const myModal = new bootstrap.Modal(document.querySelector('#authorModal'));
    myModal.show();
}