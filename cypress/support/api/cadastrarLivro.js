import { gerarToken } from "./gerarToken";

export function cadastrarLivro(titulo, autor) {
    return gerarToken().then(token => {
        cy.request({
            method: 'POST',
            url: 'books',
            headers: { 'Authorization': token },
            body: {
                "title": titulo,
                "author": autor
            }
        }).then(response => {
            expect(response.status).to.be.equal(201)
            return response.body.book.id
        })
    })
}