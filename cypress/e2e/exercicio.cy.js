/// <reference types="cypress" />
import { cadastrarLivro } from "../support/api/cadastrarLivro";

describe('Testes da Funcionalidade Catálogo de Livros', () => {
     let token
     let token2
     beforeEach(() => {
          cy.geraToken('admin@biblioteca.com', 'admin123').then(tkn => {
               token = tkn
          })
          cy.geraToken('usuario@teste.com', 'user123').then(tkn => {
               token2 = tkn
          })
     });
     // Objetivo: Verificar que a API retorna lista de livros com paginação e filtros funcionando -- Realizado
     // Validar que filtros por categoria e autores funcionam corretamente -- Realizado
     it('GET - Deve listar livros com filtros e paginação', () => {
          cy.api({
               method: 'GET',
               url: 'books',
               qs: {
                    category: 'Fantasia',
                    author: 'Tolkien',
                    limit: 1
               }
          }).should(response => {
               expect(response.status).to.be.equal(200)
               expect(response.body.books[0].author).to.be.equal("J.R.R. Tolkien")
               expect(response.body.books[0].category).to.be.equal("Fantasia")
               expect(response.body.books).to.be.an('array')
               expect(response.body.pagination.limit).to.be.equal(1)
               expect(response.body.filters.category).to.be.equal('Fantasia')
               expect(response.body.filters.author).to.be.equal('Tolkien')
          })
     });

     // Objetivo: Validar que é possível obter detalhes de um livro específico pelo ID -- Realizado
     // Verificar que todos os campos do livro são retornados corretamente -- Realizado
     it('GET - Deve obter detalhes de um livro específico', () => {
          cy.api({
               method: 'GET',
               url: 'books/17'
          }).should(response => {
               expect(response.status).to.be.equal(200)
               expect(response.body.book).to.have.property('id')
               expect(response.body.book.id).to.be.equal(17)
               expect(response.body.book).to.have.property('title')
               expect(response.body.book.title).to.be.equal("A Divina Comédia")
               expect(response.body.book).to.have.property('author')
               expect(response.body.book.author).to.be.equal("Dante Alighieri")
               expect(response.body.book).to.have.property('category')
               expect(response.body.book.category).to.be.equal("Poesia")
          })
     });

     // Objetivo: Validar que um novo livro é adicionado com sucesso ao catálogo -- Realizado
     // Verificar que apenas admin pode adicionar novos livros (validação de permissão) -- Realizado
     it('POST - Deve cadastrar um novo livro com sucesso', () => {
          let titulo = `teste${Date.now()}`
          let autor = `José de Teste${Date.now()}`
          //não admin
          cy.api({
               method: 'POST',
               url: 'books',
               headers: { 'Authorization': token2 },
               failOnStatusCode: false,
               body: {
                    "title": "teste",
                    "author": "José de Teste",
                    "category": "Literatura Brasileira",
                    "total_copies": 2
               }
          }).should(response => {
               expect(response.status).to.be.equal(403)
               expect(response.body.message).to.be.equal("Acesso negado. Apenas administradores podem realizar esta ação.")
               expect(response.body.userRole).to.be.equal("user")
          })
          //admin
          cy.api({
               method: 'POST',
               url: 'books',
               headers: { 'Authorization': token },
               body: {
                    "title": titulo,
                    "author": autor,
                    "category": "Literatura Brasileira",
                    "total_copies": 2
               }
          }).should(response => {
               expect(response.status).to.be.equal(201)
               expect(response.body.message).to.be.equal("Livro criado com sucesso.")
               expect(response.body.book).to.have.property('id')
               expect(response.body.book.title).to.be.equal(titulo)
               expect(response.body.book.author).to.be.equal(autor)
               expect(response.body.book.category).to.be.equal("Literatura Brasileira")
               expect(response.body.book.total_copies).to.be.equal(2)
          })
     });

     // Objetivo: Garantir que dados inválidos são rejeitados ao adicionar um livro -- Realizado
     // Validar mensagens de erro apropriadas para dados faltantes ou incorretos -- Realizado
     it('POST -  Deve rejeitar livro com dados inválidos', () => {
          //sem título
          cy.api({
               method: 'POST',
               url: 'books',
               failOnStatusCode: false,
               headers: { 'Authorization': token },
               body: {
                    "author": 'Jonas Silva',
               }
          }).should(response => {
               expect(response.status).to.be.equal(400)
               expect(response.body.message).to.be.equal("\"title\" is required")
          })
          //título vazio
          cy.api({
               method: 'POST',
               url: 'books',
               failOnStatusCode: false,
               headers: { 'Authorization': token },
               body: {
                    "title": '',
                    "author": 'Jonas Silva'
               }
          }).should(response => {
               expect(response.status).to.be.equal(400)
               expect(response.body.message).to.be.equal("\"title\" is not allowed to be empty")
          })
          //sem autor
          cy.api({
               method: 'POST',
               url: 'books',
               failOnStatusCode: false,
               headers: { 'Authorization': token },
               body: {
                    "title": 'As Aventuras do teste',
               }
          }).should(response => {
               expect(response.status).to.be.equal(400)
               expect(response.body.message).to.be.equal("\"author\" is required")
          })
          //autor vazio
          cy.api({
               method: 'POST',
               url: 'books',
               failOnStatusCode: false,
               headers: { 'Authorization': token },
               body: {
                    "title": 'As Aventuras do teste',
                    "author": ''
               }
          }).should(response => {
               expect(response.status).to.be.equal(400)
               expect(response.body.message).to.be.equal("\"author\" is not allowed to be empty")
          })
     });

     // Objetivo: Validar que um livro pode ser atualizado com sucesso -- Realizado
     // Verificar que apenas admin pode atualizar livros (validação de permissão) -- Realizado
     it('PUT - Deve atualizar um livro previamente cadastrado', () => {
          //admin
          cadastrarLivro('Livro para alterar', 'Autor para Alterar').then(idLivro => {
               cy.api({
                    method: 'PUT',
                    url: `books/${idLivro}`,
                    headers: { 'Authorization': token },
                    body: {
                         "title": "Nome livro atualizado",
                         "author": "Autor Atualizado",
                         "description": "Descrição atualizada do livro",
                         "category": "Categoria atualizada",
                         "editor": "Editora Atualizada",
                         "language": "Português",
                         "publication_year": 2000,
                         "pages": 300,
                         "format": "Físico",
                         "total_copies": 10,
                         "available_copies": 5
                    }
               }).should(response => {
                    expect(response.status).to.be.equal(200)
                    expect(response.body.message).to.be.equal("Livro atualizado com sucesso.")
                    expect(response.body.previousTitle).to.be.equal("Livro para alterar")
               })
          })
          //não admin
          cy.api({
               method: 'PUT',
               url: 'books/21',
               headers: { 'Authorization': token2 },
               failOnStatusCode: false,
               body: {
                    "title": "Nome livro atualizado",
                    "author": "Autor Atualizado",
                    "description": "Descrição atualizada do livro",
                    "category": "Categoria atualizada",
                    "editor": "Editora Atualizada",
                    "language": "Português",
                    "publication_year": 2000,
                    "pages": 300,
                    "format": "Físico",
                    "total_copies": 10,
                    "available_copies": 5
               }
          }).should(response => {
               expect(response.status).to.be.equal(403)
               expect(response.body.message).to.be.equal("Acesso negado. Apenas administradores podem realizar esta ação.")
          })
     });

     // Objetivo: Validar que um livro pode ser removido do catálogo -- Realizado
     // Verificar que apenas admin pode deletar livros (validação de permissão)
     it('DELETE - Deve deletar um livro previamente cadastrado', () => {
          //admin
          cadastrarLivro('Livro para deletar', 'Autor para Deletar').then(idLivro => {
               cy.api({
                    method: 'DELETE',
                    url: `books/${idLivro}`,
                    headers: { 'Authorization': token }
               }).should(response => {
                    expect(response.status).to.be.equal(200)
                    expect(response.body.message).to.be.equal("Livro deletado com sucesso.")
                    expect(response.body.deletedBook.id).to.be.equal(idLivro)
                    expect(response.body.deletedBook.title).to.be.equal("Livro para deletar")
                    expect(response.body.deletedBook.author).to.be.equal("Autor para Deletar")
               })
          })
          //não admin
          cy.api({
               method: 'DELETE',
               url: 'books/4',
               failOnStatusCode: false,
               headers: { 'Authorization': token2 }
          }).should(response => {
               expect(response.status).to.be.equal(403)
               expect(response.body.message).to.be.equal("Acesso negado. Apenas administradores podem realizar esta ação.")
          })
     });
});
